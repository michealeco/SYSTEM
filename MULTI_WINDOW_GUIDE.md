# Multi-Window Architecture Guide

## Overview

The system has been converted from a single-page localStorage-based architecture to a **true multi-window system** where:

1. **Single Login Window** - All users enter through one login interface (index.html)
2. **Role-Based Window Creation** - Main process creates appropriate window based on user role
3. **Multiple Concurrent Sessions** - Multiple users can be logged in simultaneously in separate windows
4. **IPC-Based User Passing** - User data flows via secure IPC instead of localStorage

## Architecture Flow

```
┌─────────────────────┐
│  Login Window       │  (index.html)
│  (Always Open)      │  Listens for login form
└──────────┬──────────┘
           │
           │ User submits credentials
           │
           ▼
┌─────────────────────┐
│ Main Process        │  Authenticates via database
│ (main.js)           │  Verifies bcrypt password
└──────────┬──────────┘
           │
     ┌─────┴─────┐
     │           │
     ▼           ▼
┌────────────┐ ┌──────────────────┐
│  Admin     │ │  User/Staff      │
│  Window    │ │  Window          │
│            │ │                  │
│ dashboard. │ │ user-dashboard.  │
│ html       │ │ html             │
└────────────┘ └──────────────────┘
     │                  │
     └──────┬───────────┘
            │
            ▼
    ┌───────────────────┐
    │ User closes window│
    │ or clicks Logout  │
    │ Window closes     │
    │ Login stays open  │
    └───────────────────┘
```

## Key Components

### 1. Login Process (renderer.js)
- User fills username and password in index.html
- Validates input and calls `window.electronAPI.authenticateUser(username, password)`
- On success, calls `window.electronAPI.loginSuccessful(user)`
- **No longer** stores user in localStorage
- **No longer** redirects to HTML pages

### 2. Main Process (main.js)
- Maintains persistent login window
- Has `createLoginWindow()` - Creates and shows login window
- Has `createDashboardWindow(user)` - Creates appropriate dashboard based on role
- Stores dashboard window references to prevent duplicates
- When user logs out (closes window), window reference is cleaned up
- IPC handler `login-successful` receives user data and creates dashboard

### 3. Preload Bridge (preload.js)
- New method: `loginSuccessful(user)` - Calls IPC handler to create dashboard
- New method: `onSetUser(callback)` - Listens for 'set-user' IPC event from main
- All database methods still available (authenticateUser, createUser, etc.)

### 4. Dashboard Windows (dashboard.js & user-dashboard.js)
- **No longer** read from localStorage on load
- Instead, set up listener: `window.electronAPI.onSetUser((user) => { currentUser = user; ... })`
- Receive user object via IPC from main process
- Logout closes the window: `window.close()`
- **No redirect** back to login (window just closes, login stays open)

## Testing the New Architecture

### Test Case 1: Single User Login
1. Start the app with `npm start`
2. Login as admin (username: admin, password: admin)
3. Admin dashboard opens in new window
4. Login window stays open
5. Close admin window
6. Login window still visible
7. Can login again with another user

**Expected Result**: ✅ Two separate windows, clean window management

### Test Case 2: Multiple Concurrent Users
1. Start app
2. Login as admin (username: admin, password: admin) → Admin window opens
3. In login window, login as user (username: staff1, password: password123) → User window opens
4. Both windows active simultaneously
5. Close admin window
6. User window still open
7. Close user window
8. Only login window remains

**Expected Result**: ✅ Multiple users in separate windows, independent operation

### Test Case 3: Role-Based Window Opening
1. Admin logs in → Should see admin dashboard (users table, activity logs, etc.)
2. Logout and login as user → Should see user portal (profile, documents, etc.)
3. Each role gets correct window

**Expected Result**: ✅ Role-appropriate UI loaded

### Test Case 4: Logout Behavior
1. Open admin window
2. Click logout button
3. Window closes
4. Login window remains open

**Expected Result**: ✅ Window closes cleanly, login stays available

### Test Case 5: Password Security
1. Try login with wrong password
2. Error message appears in login window
3. Login window still active, form clearable
4. Can retry login

**Expected Result**: ✅ Proper error handling, no window creation on failed auth

## IPC Communication

### From Renderer (index.html):
```javascript
// After successful authentication:
await window.electronAPI.loginSuccessful(user);
```

### To Renderer (dashboard windows):
```javascript
// Listen for user data from main process:
window.electronAPI.onSetUser((user) => {
  currentUser = user;
  loadProfileInfo();
});
```

### IPC Flow:
```
Renderer (index.html)
  └─> window.electronAPI.loginSuccessful(user)
        └─> IPC: 'login-successful'
              └─> Main Process (main.js)
                    └─> createDashboardWindow(user)
                          └─> webContents.send('set-user', user)
                                └─> New Dashboard Window
                                      └─> window.electronAPI.onSetUser(callback)
                                            └─> Receive user object
```

## No More localStorage

The system no longer relies on localStorage for user data:

❌ **OLD**: `localStorage.setItem('currentUser', JSON.stringify(user))`
❌ **OLD**: `const user = JSON.parse(localStorage.getItem('currentUser'))`

✅ **NEW**: `await window.electronAPI.loginSuccessful(user)`
✅ **NEW**: `window.electronAPI.onSetUser((user) => { ... })`

## Window Management

### Dashboard Window Deduplication
If user tries to open multiple windows for same user:
```javascript
const windowKey = `dashboard-${user.id}`;
if (dashboardWindows[windowKey]) {
  dashboardWindows[windowKey].focus();
  return; // Don't create duplicate
}
```

### Window Lifecycle
1. User closes dashboard window
2. 'closed' event triggers cleanup
3. Window reference removed from `dashboardWindows` object
4. User can login again and create new window

## Database Integration

- User authentication uses bcryptjs password hashing
- Activity logging still works (logs login/logout actions)
- User data passed securely via IPC (never exposed to renderer until authenticated)
- All database queries go through main process

## Security Benefits

1. **IPC Isolation**: User data passed through secure IPC, not exposed in renderer memory initially
2. **No localStorage**: Credentials not stored in easily-accessible storage
3. **Window Separation**: Each user session independent, no cross-contamination
4. **Authentication at Entry**: Main process gates which windows are created
5. **bcryptjs Passwords**: Secure password hashing in database

## Troubleshooting

### Dashboard Window Won't Open
- Check console for IPC errors
- Verify `createDashboardWindow()` is being called in main.js
- Ensure `window.electronAPI.onSetUser()` listener is set up

### User Data Not Appearing
- Verify IPC 'set-user' event is being sent from main process
- Check that dashboard.js/user-dashboard.js have onSetUser listener
- Look for console errors about undefined currentUser

### localStorage Still Being Used
- Renderer.js no longer stores user in localStorage
- Dashboard files no longer read from localStorage
- If getting old data, clear browser cache/localStorage

### Login Window Doesn't Reappear
- Login window should always remain open (not closed on dashboard open)
- Check main.js `createDashboardWindow()` - it should NOT close login window

## Future Enhancements

1. **Session Persistence**: Could store window positions/states
2. **User Presence**: Track which windows are open for which users
3. **Cross-Window Communication**: Share data between windows of same user
4. **Window Recovery**: Auto-reopen windows on app restart
5. **Activity Monitoring**: Log window open/close in activity log

## File Changes Summary

| File | Changes |
|------|---------|
| renderer.js | Calls `loginSuccessful()` instead of redirecting; no localStorage |
| dashboard.js | Uses `onSetUser()` listener instead of localStorage |
| user-dashboard.js | Uses `onSetUser()` listener instead of localStorage |
| main.js | Implements multi-window architecture (refactored) |
| preload.js | Added `loginSuccessful()` and `onSetUser()` methods |

All other files (HTML, CSS, database.js) remain unchanged.
