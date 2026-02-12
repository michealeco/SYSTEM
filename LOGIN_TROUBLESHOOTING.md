# Login Troubleshooting Guide

## Fix Applied

The login issue was caused by a **race condition** where the 'set-user' IPC event was being sent from the main process before the dashboard window's event listener was ready to receive it.

### What Was Changed

**Problem:**
```javascript
// OLD - LISTENER SET UP INSIDE DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {
  window.electronAPI.onSetUser((user) => { ... });  // ❌ Too late!
});

// Meanwhile, main.js sends 'set-user' AFTER 'did-finish-load'
dashboardWindow.webContents.on('did-finish-load', () => {
  dashboardWindow.webContents.send('set-user', user);  // 🔥 Event fires before listener is ready!
});
```

**Solution:**
```javascript
// NEW - LISTENER SET UP IMMEDIATELY
window.electronAPI.onSetUser((user) => { ... });  // ✅ Ready immediately!

// When 'set-user' event fires, listener is already waiting
document.addEventListener('DOMContentLoaded', async () => {
  // User data already received via listener
});
```

### Files Fixed

1. **dashboard.js** - Moved `onSetUser()` listener outside DOMContentLoaded
2. **user-dashboard.js** - Moved `onSetUser()` listener outside DOMContentLoaded

## Testing Login

### Test Credentials

**Default Admin User:**
- Username: `admin`
- Password: `admin`

**Test User (if created):**
- Username: `staff1`
- Password: `password123`

### Expected Flow

1. App opens → Login window appears
2. Enter admin username and password
3. Click "Login"
4. **Expected Results:**
   - Login window closes
   - Admin dashboard window opens
   - Shows "Welcome, Administrator! (super_admin)"
   - User management table visible
   - Activity log visible

### If Login Still Doesn't Work

**Step 1: Check Browser Console**
- Press `Ctrl+Shift+I` to open Developer Tools in the app
- Go to "Console" tab
- Look for error messages
- Common errors:
  - `Cannot read property 'onSetUser' of undefined` → Issue with preload.js
  - `Uncaught SyntaxError` → Issue with JavaScript file syntax
  - `IPC invoke timeout` → IPC communication problem

**Step 2: Check Application Logs**
- Look at the terminal where `npm start` is running
- Should see:
  ```
  Connected to SQLite database
  Users table initialized
  Logs table initialized
  Default admin user ready
  ```

**Step 3: Verify Database**
- Check if `app.db` file exists in project directory
- If not, database isn't initializing
- Solution: Delete database and restart app
  ```powershell
  Remove-Item -Path "app.db" -Force -ErrorAction SilentlyContinue
  npm start
  ```

**Step 4: Test IPC Communication**
- In browser console, run:
  ```javascript
  window.electronAPI.authenticateUser('admin', 'admin').then(user => {
    console.log('Auth successful:', user);
  }).catch(err => {
    console.error('Auth failed:', err);
  });
  ```
- Should return user object or error message

## Event Flow Diagram

```
┌──────────────────────────────────────────────┐
│ Dashboard Window Creates                     │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────┐
│ Page HTML starts loading                     │
│ JavaScript runs (top-level code)             │
│                                              │
│ ✅ onSetUser listener REGISTERS HERE         │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────┐
│ Page finishes loading (did-finish-load)      │
│ Main process sends 'set-user' event          │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────┐
│ ✅ onSetUser callback FIRES                   │
│ currentUser variable set                     │
│ loadUsers(), loadLogs() called               │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────────┐
│ DOMContentLoaded event fires                 │
│ (but initialization already done)            │
└──────────────────────────────────────────────┘
```

## Recovery Steps If Still Broken

If login still doesn't work after applying fixes:

1. **Clean restart:**
   ```powershell
   npm stop  # Stop any running instances
   Remove-Item -Path "app.db" -Force -ErrorAction SilentlyContinue
   npm start
   ```

2. **Check for syntax errors:**
   ```powershell
   # In VS Code, open each file and check for red squiggles
   # Files to check: renderer.js, dashboard.js, user-dashboard.js, main.js, preload.js
   ```

3. **Verify preload.js exports:**
   - Make sure all methods are exposed in `contextBridge.exposeInMainWorld`
   - Check that `loginSuccessful` and `onSetUser` are present

4. **Check main.js IPC handler:**
   - Verify `ipcMain.handle('login-successful', ...)` exists
   - Verify `createDashboardWindow(user)` is being called

## Manual Test Procedure

1. Open Developer Tools (Ctrl+Shift+I) in login window
2. Go to Console tab
3. Try authenticating manually:
   ```javascript
   await window.electronAPI.authenticateUser('admin', 'admin')
   ```
   - Should return user object with id, username, fullname, role
   - If null or undefined → Authentication failed (password wrong or user missing)

4. If authentication works but dashboard doesn't open:
   ```javascript
   // Manually trigger dashboard creation (this would require user object from above)
   const user = await window.electronAPI.authenticateUser('admin', 'admin');
   await window.electronAPI.loginSuccessful(user);
   ```
   - This should create dashboard window

## Common Issues & Fixes

| Issue | Cause | Solution |
|-------|-------|----------|
| "Cannot read property 'authenticateUser'" | Preload not loading | Check preload.js path in main.js |
| "IPC invoke timeout" | Main handler missing | Check ipcMain.handle in main.js |
| Login button does nothing | JavaScript error | Check browser console for errors |
| Dashboard window opens but is blank | User data not received | Check onSetUser listener in dashboard.js |
| "Invalid username or password" always shows | Database empty | Delete app.db and restart |
| Multiple error lines in console | Possible syntax error | Reload page (F5) or restart app |

## Database Reset

If you want a fresh start with default data:

```powershell
# Stop the app first
# Then delete the database
Remove-Item -Path "app.db" -Force -ErrorAction SilentlyContinue

# Start again - new database will be created with default admin user
npm start
```

## Contact Points for IPC

**From Renderer (index.html/renderer.js):**
- `window.electronAPI.authenticateUser(username, password)` - Returns user object or null
- `window.electronAPI.loginSuccessful(user)` - Triggers dashboard creation
- `window.electronAPI.logAction(userId, action, details)` - Logs activity

**From Main Process (main.js):**
- `dashboardWindow.webContents.send('set-user', user)` - Sends user to dashboard
- `ipcMain.handle('login-successful', callback)` - Receives loginSuccessful call

**Event Listeners (dashboard.js/user-dashboard.js):**
- `window.electronAPI.onSetUser(callback)` - Receives user from main process

## Next Steps If Still Stuck

1. Check browser console output (Ctrl+Shift+I)
2. Check terminal output where npm start is running
3. Look for "error", "undefined", or "Cannot read" messages
4. Share the exact error message you see

The fix applied should resolve the timing issue that was preventing login from working.
