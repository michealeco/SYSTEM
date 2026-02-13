// Consolidated dashboard renderer script
// Single authoritative copy — no duplicate declarations.

let currentUser = null;
let isEditing = false;
let editingUserId = null;

// Helpful global error logging
window.addEventListener('error', ev => {
  try {
    console.error('[Renderer Error]', ev.message, ev.filename, ev.lineno, ev.colno, ev.error);
    window.electronAPI?.logAction?.(null, 'RENDERER_ERROR', `${ev.message} @ ${ev.filename}:${ev.lineno}:${ev.colno}`);
  } catch (e) { console.error('Error in global error handler', e); }
});

window.addEventListener('unhandledrejection', ev => {
  try {
    console.error('[UnhandledRejection]', ev.reason);
    const msg = ev.reason?.message ?? String(ev.reason);
    window.electronAPI?.logAction?.(null, 'UNHANDLED_REJECTION', msg);
  } catch (e) { console.error('Error in unhandledrejection handler', e); }
});

// Initialization when main process provides user data (preload exposes onSetUser)
function initForUser(user) {
  if (!user) return;
  currentUser = user;

  const greetingEl = document.getElementById('userGreeting');
  if (greetingEl) greetingEl.textContent = `Welcome, ${currentUser.fullname}! (${currentUser.role})`;

  // Render appropriate menu and initial page based on role
  renderMenuForRole(currentUser.role);

  setupEventListeners();

  if (['admin', 'super_admin'].includes(currentUser.role)) {
    loadUsers();
    loadLogs();
    navigateToPage('users');
  } else {
    // user/staff view
    populateProfileForUser();
    navigateToPage('profile');
  }
}

function renderMenuForRole(role) {
  const sidebarHeader = document.querySelector('.sidebar-header h2');
  const sidebarGreeting = document.getElementById('userGreeting');
  const menu = document.querySelector('.sidebar-menu');

  if (!menu) return;

  if (role === 'admin' || role === 'super_admin') {
    if (sidebarHeader) sidebarHeader.textContent = 'Admin Panel';
    menu.innerHTML = `
      <a href="#" class="menu-item active" data-page="users"><span>👥</span> Manage Users</a>
      <a href="#" class="menu-item" data-page="logs"><span>📋</span> Activity Logs</a>
      <a href="#" class="menu-item" data-page="settings"><span>⚙️</span> Settings</a>
    `;
    // ensure add user button visible
    document.getElementById('addUserBtn')?.classList.remove('hidden');
  } else {
    if (sidebarHeader) sidebarHeader.textContent = 'User Portal';
    menu.innerHTML = `
      <a href="#" class="menu-item active" data-page="profile"><span>👤</span> My Profile</a>
      <a href="#" class="menu-item" data-page="documents"><span>📄</span> My Documents</a>
      <a href="#" class="menu-item" data-page="requests"><span>📋</span> My Requests</a>
      <a href="#" class="menu-item" data-page="settings"><span>⚙️</span> Settings</a>
    `;
    // hide admin-only controls
    document.getElementById('addUserBtn')?.classList.add('hidden');
    document.getElementById('createUserForm')?.classList.add('hidden');
  }
  // update greeting text if present
  if (sidebarGreeting) sidebarGreeting.textContent = `Welcome, ${currentUser.fullname}! (${currentUser.role})`;
}

function populateProfileForUser() {
  try {
    const fullnameEl = document.getElementById('profileFullname');
    const usernameEl = document.getElementById('profileUsername');
    const roleEl = document.getElementById('profileRole');
    const dateEl = document.getElementById('profileDate');
    const greetingEl = document.getElementById('userGreeting');

    if (fullnameEl) fullnameEl.textContent = currentUser.fullname || '';
    if (usernameEl) usernameEl.textContent = currentUser.username || '';
    if (roleEl) roleEl.textContent = currentUser.role ? currentUser.role.replace('_', ' ') : '';
    if (dateEl) dateEl.textContent = currentUser.created_at ? new Date(currentUser.created_at).toLocaleDateString() : '';
    if (greetingEl) greetingEl.textContent = `Welcome, ${currentUser.fullname}!`;
  } catch (e) { console.error('populateProfileForUser error', e); }
}

if (window.electronAPI?.onSetUser) window.electronAPI.onSetUser(initForUser);

document.addEventListener('DOMContentLoaded', () => {
  // Page is driven by IPC; nothing special here.
});

function setupEventListeners() {
  // Sidebar nav - use event delegation for dynamic menu items
  const sidebarMenu = document.querySelector('.sidebar-menu');
  if (sidebarMenu) {
    sidebarMenu.removeEventListener('click', handleMenuClick);
    sidebarMenu.addEventListener('click', handleMenuClick);
  }

  // Add user
  const addBtn = document.getElementById('addUserBtn');
  addBtn?.addEventListener('click', () => {
    isEditing = false; editingUserId = null;
    document.getElementById('createUserForm')?.classList.remove('hidden');
    document.getElementById('userForm')?.reset();
    const fmsg = document.getElementById('formMessage'); if (fmsg) { fmsg.textContent = ''; fmsg.className = 'form-message'; }
    const submitBtn = document.querySelector('#userForm button[type="submit"]'); if (submitBtn) submitBtn.textContent = 'Create User';
    const pwdGroup = document.getElementById('newPassword')?.closest('.form-group'); if (pwdGroup) pwdGroup.style.display = '';
    const nu = document.getElementById('newUsername'); if (nu) nu.disabled = false;
  });

  // Cancel
  document.getElementById('cancelBtn')?.addEventListener('click', () => {
    isEditing = false; editingUserId = null; document.getElementById('createUserForm')?.classList.add('hidden');
  });

  // Form submit
  document.getElementById('userForm')?.addEventListener('submit', handleUserFormSubmit);

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    try {
      await window.electronAPI.logout();
    } catch (err) {
      console.error('Logout error', err);
      window.close();
    }
  });
}

function handleMenuClick(e) {
  const menuItem = e.target.closest('.menu-item');
  if (!menuItem) return;
  
  e.preventDefault();
  const page = menuItem.dataset.page;
  navigateToPage(page);
  
  // Update active state
  document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
  menuItem.classList.add('active');
}

function navigateToPage(page) {
  document.querySelectorAll('.content-page').forEach(p => p.classList.remove('active'));
  const pageEl = document.getElementById(page + 'Page');
  if (pageEl) {
    pageEl.classList.add('active');
    if (page === 'logs') loadLogs(); else if (page === 'users') loadUsers();
  }
}

async function loadUsers() {
  try {
    const tbody = document.getElementById('usersTableBody'); if (!tbody) return;
    const users = await window.electronAPI.getAllUsers();
    if (!users || users.length === 0) { tbody.innerHTML = '<tr><td colspan="6" class="text-center">No users found</td></tr>'; return; }

    tbody.innerHTML = users.map(u => {
      const canDelete = currentUser && u.id !== currentUser.id;
      const deleteButton = canDelete ? `<button class="btn-small btn-delete" onclick="deleteUser(${u.id}, '${u.username}')">Delete</button>` : '<button class="btn-small" disabled>Delete</button>';
      return `
        <tr>
          <td>${u.id}</td>
          <td>${u.username}</td>
          <td>${u.fullname}</td>
          <td><span class="role-badge role-${u.role.replace('_','-')}">${u.role}</span></td>
          <td>${new Date(u.created_at).toLocaleDateString()}</td>
          <td class="actions">
            <button class="btn-small btn-edit" onclick="editUser(${u.id}, '${u.username}')">Edit</button>
            ${deleteButton}
          </td>
        </tr>`;
    }).join('');
  } catch (err) { console.error('loadUsers error', err); const tbody = document.getElementById('usersTableBody'); if (tbody) tbody.innerHTML = '<tr><td colspan="6" class="text-center error">Error loading users</td></tr>'; }
}

async function loadLogs() {
  try {
    const tbody = document.getElementById('logsTableBody'); if (!tbody) return;
    const logs = await window.electronAPI.getLogs(100);
    if (!logs || logs.length === 0) { tbody.innerHTML = '<tr><td colspan="4" class="text-center">No logs found</td></tr>'; return; }
    tbody.innerHTML = logs.map(l => `
      <tr>
        <td>${new Date(l.created_at).toLocaleString()}</td>
        <td>${l.username || 'System'}</td>
        <td>${l.action}</td>
        <td>${l.details}</td>
      </tr>`).join('');
  } catch (err) { console.error('loadLogs error', err); const tbody = document.getElementById('logsTableBody'); if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="text-center error">Error loading logs</td></tr>'; }
}

async function handleCreateUser(e) {
  e?.preventDefault?.();
  const formMessage = document.getElementById('formMessage');
  const username = document.getElementById('newUsername')?.value.trim();
  const password = document.getElementById('newPassword')?.value;
  const fullname = document.getElementById('newFullname')?.value.trim();
  const role = document.getElementById('newRole')?.value || 'user';

  if (!username || username.length < 3) { if (formMessage) { formMessage.textContent = 'Username must be at least 3 characters'; formMessage.className = 'form-message error'; } return; }
  if (!password || password.length < 6) { if (formMessage) { formMessage.textContent = 'Password must be at least 6 characters'; formMessage.className = 'form-message error'; } return; }
  if (!fullname || fullname.length < 2) { if (formMessage) { formMessage.textContent = 'Full name is required'; formMessage.className = 'form-message error'; } return; }

  try {
    if (formMessage) { formMessage.textContent = 'Creating user...'; formMessage.className = 'form-message info'; }
    await window.electronAPI.createUser(username, password, fullname, role);
    await window.electronAPI.logAction(currentUser.id, 'CREATE_USER', `Created user: ${username} with role: ${role}`);
    if (formMessage) { formMessage.textContent = 'User created successfully'; formMessage.className = 'form-message success'; }
    setTimeout(() => { document.getElementById('userForm')?.reset(); document.getElementById('createUserForm')?.classList.add('hidden'); loadUsers(); }, 800);
  } catch (err) { console.error('createUser err', err); if (formMessage) { formMessage.textContent = err.message || 'Error creating user'; formMessage.className = 'form-message error'; } }
}

async function handleUserFormSubmit(e) {
  e?.preventDefault?.();
  const formMessage = document.getElementById('formMessage');

  if (isEditing && editingUserId) {
    const fullname = document.getElementById('newFullname')?.value.trim();
    const role = document.getElementById('newRole')?.value || 'user';
    if (!fullname || fullname.length < 2) { if (formMessage) { formMessage.textContent = 'Full name is required'; formMessage.className = 'form-message error'; } return; }
    try {
      if (formMessage) { formMessage.textContent = 'Updating user...'; formMessage.className = 'form-message info'; }
      await window.electronAPI.updateUser(editingUserId, fullname, role);
      await window.electronAPI.logAction(currentUser.id, 'UPDATE_USER', `Updated user ID ${editingUserId}`);
      if (formMessage) { formMessage.textContent = 'User updated successfully'; formMessage.className = 'form-message success'; }
      setTimeout(() => {
        document.getElementById('userForm')?.reset(); document.getElementById('createUserForm')?.classList.add('hidden');
        isEditing = false; editingUserId = null; document.querySelector('#userForm button[type="submit"]') && (document.querySelector('#userForm button[type="submit"]').textContent = 'Create User');
        const pwdGroup = document.getElementById('newPassword')?.closest('.form-group'); if (pwdGroup) pwdGroup.style.display = '';
        const newUsername = document.getElementById('newUsername'); if (newUsername) newUsername.disabled = false;
        loadUsers();
      }, 800);
    } catch (err) { console.error('updateUser err', err); if (formMessage) { formMessage.textContent = err.message || 'Error updating user'; formMessage.className = 'form-message error'; } }
  } else {
    await handleCreateUser(e);
  }
}

async function deleteUser(userId, username) {
  if (!currentUser) return; if (userId === currentUser.id) { alert('You cannot delete your own account'); return; }
  if (!confirm(`Are you sure you want to delete user "${username}"?`)) return;
  try {
    await window.electronAPI.deleteUser(userId);
    await window.electronAPI.logAction(currentUser.id, 'DELETE_USER', `Deleted user: ${username} (ID: ${userId})`);
    loadUsers();
  } catch (err) { console.error('deleteUser err', err); alert('Error deleting user: ' + (err.message || 'Unknown error')); }
}

async function editUser(userId, username) {
  try {
    const user = await window.electronAPI.getUserById(userId);
    if (!user) { alert('User not found'); return; }
    isEditing = true; editingUserId = userId;
    document.getElementById('createUserForm')?.classList.remove('hidden');
    const nu = document.getElementById('newUsername'); if (nu) { nu.value = user.username; nu.disabled = true; }
    const pwdGroup = document.getElementById('newPassword')?.closest('.form-group'); if (pwdGroup) pwdGroup.style.display = 'none';
    document.getElementById('newPassword') && (document.getElementById('newPassword').value = '');
    document.getElementById('newFullname') && (document.getElementById('newFullname').value = user.fullname || '');
    document.getElementById('newRole') && (document.getElementById('newRole').value = user.role || 'user');
    document.querySelector('#userForm button[type="submit"]') && (document.querySelector('#userForm button[type="submit"]').textContent = 'Update User');
    const fm = document.getElementById('formMessage'); if (fm) fm.textContent = '';
  } catch (err) { console.error('editUser err', err); alert('Failed to load user for editing'); }
}
