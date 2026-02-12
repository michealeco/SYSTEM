let currentUser = null;

// Set up listener for user data from main process
window.electronAPI.onSetUser((user) => {
  currentUser = user;
  
  // Only allow user/staff roles
  if (user.role !== 'user' && user.role !== 'staff') {
    window.close();
    return;
  }
  
  // Load user info
  loadProfileInfo();
  setupEventListeners();
});

// When DOM loads
document.addEventListener('DOMContentLoaded', () => {
  // All initialization happens when IPC event arrives
});

function loadProfileInfo() {
  try {
    const fullnameEl = document.getElementById('profileFullname');
    const usernameEl = document.getElementById('profileUsername');
    const roleEl = document.getElementById('profileRole');
    const dateEl = document.getElementById('profileDate');
    const greetingEl = document.getElementById('userGreeting');
    
    if (fullnameEl) fullnameEl.textContent = currentUser.fullname;
    if (usernameEl) usernameEl.textContent = currentUser.username;
    if (roleEl) roleEl.textContent = capitalizeRole(currentUser.role);
    if (dateEl) dateEl.textContent = new Date(currentUser.created_at).toLocaleDateString();
    if (greetingEl) greetingEl.textContent = `Welcome, ${currentUser.fullname}!`;
  } catch (error) {
    console.error('Error loading profile info:', error);
  }
}

function capitalizeRole(role) {
  return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function setupEventListeners() {
  // Sidebar navigation
  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      navigateToPage(page);
      
      // Update active state
      document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // Logout button
  document.getElementById('logoutBtn').addEventListener('click', () => {
    window.close();
  });

  // Change password form
  document.getElementById('changePasswordForm').addEventListener('submit', handleChangePassword);

  // Delete account button
  document.getElementById('deleteAccountBtn').addEventListener('click', handleDeleteAccount);
}

function navigateToPage(page) {
  // Hide all pages
  document.querySelectorAll('.content-page').forEach(p => p.classList.remove('active'));
  
  // Show selected page
  const pageElement = document.getElementById(page + 'Page');
  if (pageElement) {
    pageElement.classList.add('active');
  }
}

async function handleChangePassword(e) {
  e.preventDefault();

  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const message = document.getElementById('passwordMessage');

  // Validation
  if (newPassword.length < 6) {
    message.textContent = 'New password must be at least 6 characters';
    message.className = 'form-message error';
    return;
  }

  if (newPassword !== confirmPassword) {
    message.textContent = 'Passwords do not match';
    message.className = 'form-message error';
    return;
  }

  try {
    message.textContent = 'Updating password...';
    message.className = 'form-message info';

    // TODO: Implement actual password change via IPC
    message.textContent = 'Password change feature coming soon';
    message.className = 'form-message info';

    setTimeout(() => {
      document.getElementById('changePasswordForm').reset();
    }, 1500);
  } catch (error) {
    console.error('Error changing password:', error);
    message.textContent = 'Error changing password';
    message.className = 'form-message error';
  }
}

async function handleDeleteAccount() {
  const confirmed = confirm('Are you sure you want to delete your account? This action cannot be undone.');
  
  if (!confirmed) return;

  const finalConfirm = confirm('This will permanently delete your account and all associated data. Continue?');
  
  if (!finalConfirm) return;

  try {
    // TODO: Implement account deletion via IPC
    alert('Account deletion feature coming soon');
  } catch (error) {
    console.error('Error deleting account:', error);
    alert('Error deleting account');
  }
}
