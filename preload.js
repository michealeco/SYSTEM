const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // User authentication
  authenticateUser: (username, password) => 
    ipcRenderer.invoke('authenticate-user', username, password),

  loginSuccessful: (user) =>
    ipcRenderer.invoke('login-successful', user),

  // Listen for user data sent from main process
  onSetUser: (callback) => {
    ipcRenderer.on('set-user', (event, user) => {
      console.log('[Preload] Received set-user event:', user);
      callback(user);
    });
  },

  // User management
  createUser: (username, password, fullname, role) =>
    ipcRenderer.invoke('create-user', username, password, fullname, role),

  getAllUsers: () =>
    ipcRenderer.invoke('get-all-users'),

  getUserById: (id) =>
    ipcRenderer.invoke('get-user-by-id', id),

  updateUser: (id, fullname, role) =>
    ipcRenderer.invoke('update-user', id, fullname, role),

  deleteUser: (id) =>
    ipcRenderer.invoke('delete-user', id),

  // Logging
  logAction: (userId, action, details) =>
    ipcRenderer.invoke('log-action', userId, action, details),

  getLogs: (limit = 100) =>
    ipcRenderer.invoke('get-logs', limit),

  // Logout
  logout: () =>
    ipcRenderer.invoke('logout')
});
