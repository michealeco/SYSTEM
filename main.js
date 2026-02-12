const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const { dbMethods } = require('./database');

let loginWindow;
let dashboardWindows = {};
let _adminTestsRun = false;

const createLoginWindow = () => {
  loginWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  loginWindow.loadFile('index.html');

  loginWindow.on('closed', () => {
    loginWindow = null;
  });
};

const createDashboardWindow = (user) => {
  const windowId = `dashboard-${user.id}`;

  if (dashboardWindows[windowId] && !dashboardWindows[windowId].isDestroyed()) {
    dashboardWindows[windowId].focus();
    return;
  }

  const dashboardWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'icon.png')
  });

  // Always use the centralized dashboard UI; it adapts by role
  dashboardWindow.loadFile('dashboard.html');

  // Forward renderer console messages to main process for easier debugging
  dashboardWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[Renderer:${windowId}] [level:${level}] ${message} (${sourceId}:${line})`);
  });
  dashboardWindow.webContents.openDevTools();

  dashboardWindow.webContents.on('did-finish-load', () => {
    console.log('[Main] Dashboard loaded, sending user data');
    dashboardWindow.webContents.send('set-user', user);

    // Close login window after dashboard is ready
    if (loginWindow && !loginWindow.isDestroyed()) {
      loginWindow.close();
    }

    // Run admin flows tests once automatically if explicitly enabled
    if (process.env.RUN_ADMIN_TESTS === '1' && !_adminTestsRun) {
      _adminTestsRun = true;
      setTimeout(() => runAdminFlows(dashboardWindow, user), 1200);
    }
  });

  dashboardWindow.show();

  // Store window reference
  dashboardWindows[windowId] = dashboardWindow;

  dashboardWindow.on('closed', () => {
    delete dashboardWindows[windowId];
  });

  return dashboardWindow;
};

// Helper: run create/edit/delete admin flows inside renderer (one-time)
async function runAdminFlows(window, user) {
  try {
    console.log('[Tester] Starting admin flows test');
    const wc = window.webContents;

    // Create a test user
    const createRes = await wc.executeJavaScript(`(async () => {
      try {
        const username = 'test_user_' + Date.now();
        await window.electronAPI.createUser(username, 'password123', 'Test User', 'user');
        console.log('[RendererTester] Created', username);
        return username;
      } catch (e) { console.error('[RendererTester] create error', e); throw e; }
    })()`);

    // Edit the test user (change fullname)
    const editRes = await wc.executeJavaScript(`(async (username) => {
      try {
        // fetch all users to find id
        const users = await window.electronAPI.getAllUsers();
        const u = users.find(x => x.username === username);
        if (!u) throw new Error('Created user not found');
        await window.electronAPI.updateUser(u.id, 'Edited Name', 'user');
        console.log('[RendererTester] Updated', username, 'id=' + u.id);
        return u.id;
      } catch (e) { console.error('[RendererTester] edit error', e); throw e; }
    })(${JSON.stringify(createRes)})`);

    // Delete the test user
    const delRes = await wc.executeJavaScript(`(async (uid, username) => {
      try {
        await window.electronAPI.deleteUser(uid);
        console.log('[RendererTester] Deleted', username);
        return true;
      } catch (e) { console.error('[RendererTester] delete error', e); throw e; }
    })(${editRes}, ${JSON.stringify(createRes)})`);

    console.log('[Tester] Admin flows test completed successfully');
  } catch (err) {
    console.error('[Tester] Admin flows test failed', err);
  }
}

// IPC Handlers for Database Operations
ipcMain.handle('authenticate-user', (event, username, password) => {
  return new Promise((resolve, reject) => {
    dbMethods.authenticateUser(username, password, (err, user) => {
      if (err) reject(err);
      else resolve(user);
    });
  });
});

ipcMain.handle('login-successful', (event, user) => {
  console.log('Login successful - creating dashboard for user:', user.username, 'with role:', user.role);
  createDashboardWindow(user);
  return { success: true };
});

ipcMain.handle('create-user', (event, username, password, fullname, role) => {
  return new Promise((resolve, reject) => {
    dbMethods.createUser(username, password, fullname, role, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID });
    });
  });
});

ipcMain.handle('get-all-users', () => {
  return new Promise((resolve, reject) => {
    dbMethods.getAllUsers((err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
});

ipcMain.handle('get-all-users-including-inactive', () => {
  return new Promise((resolve, reject) => {
    dbMethods.getAllUsersIncludingInactive((err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
});

ipcMain.handle('get-user-by-id', (event, id) => {
  return new Promise((resolve, reject) => {
    dbMethods.getUserById(id, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
});

ipcMain.handle('update-user', (event, id, fullname, role) => {
  return new Promise((resolve, reject) => {
    dbMethods.updateUser(id, fullname, role, (err) => {
      if (err) reject(err);
      else resolve({ success: true });
    });
  });
});

ipcMain.handle('delete-user', (event, id) => {
  return new Promise((resolve, reject) => {
    dbMethods.deleteUser(id, (err) => {
      if (err) reject(err);
      else resolve({ success: true });
    });
  });
});

ipcMain.handle('reactivate-user', (event, id) => {
  return new Promise((resolve, reject) => {
    dbMethods.reactivateUser(id, (err) => {
      if (err) reject(err);
      else resolve({ success: true });
    });
  });
});

ipcMain.handle('log-action', (event, userId, action, details) => {
  return new Promise((resolve, reject) => {
    dbMethods.logAction(userId, action, details, (err) => {
      if (err) reject(err);
      else resolve({ success: true });
    });
  });
});

ipcMain.handle('get-logs', (event, limit) => {
  return new Promise((resolve, reject) => {
    dbMethods.getLogs(limit, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
});

ipcMain.handle('logout', (event) => {
  // Close all dashboard windows
  Object.values(dashboardWindows).forEach(win => {
    if (win && !win.isDestroyed()) {
      win.close();
    }
  });
  dashboardWindows = {};
  
  // Open login window
  createLoginWindow();
  return { success: true };
});

app.on('ready', createLoginWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (loginWindow === null) {
    createLoginWindow();
  }
});
