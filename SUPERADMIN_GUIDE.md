# Superadmin System - Quick Reference Guide

## 🚀 System Overview

Your Sanoguniang Bayan ng Talisay management system is fully operational with a complete superadmin dashboard for user management and system monitoring.

## 🔐 Default Login Credentials

```
Username: admin
Password: admin123
```

## 📁 Key System Files

| File | Purpose |
|------|---------|
| `index.html` | Login page |
| `dashboard.html` | Admin dashboard (Users, Logs, Settings) |
| `database.js` | SQLite database setup and operations |
| `main.js` | Electron main process with IPC handlers |
| `preload.js` | Secure API bridge |
| `renderer.js` | Login form handler |
| `dashboard.js` | Dashboard functionality |
| `styles.css` | Application styling |
| `app.db` | SQLite database file (auto-created) |

## 🎯 Superadmin Features

### 1. **User Management**
- ✅ View all system users
- ✅ Create new users with roles
- ✅ Delete users (except own account)
- ✅ Display user information and creation dates
- ✅ Real-time updates

### 2. **Activity Logs**
- ✅ Track all system actions
- ✅ Login events
- ✅ User creation/deletion
- ✅ Timestamp tracking
- ✅ User identification

### 3. **Dashboard Pages**
1. **Users Tab** - Manage user accounts
2. **Logs Tab** - View activity history
3. **Settings Tab** - System information

## 📊 User Roles Available

| Role | Description |
|------|-------------|
| `user` | Standard user access |
| `staff` | Staff member access |
| `admin` | Administrator privileges |
| `super_admin` | Full system access (current) |

## 🔐 Security Features

- **Password Hashing**: bcryptjs with 10-round encryption
- **Context Isolation**: Electron context isolation enabled
- **IPC Communication**: Secure main/renderer communication
- **Input Validation**: Client and server-side validation
- **Database Constraints**: Unique username enforcement
- **Audit Trail**: All actions logged with timestamps

## 💻 System Requirements

- Node.js 14+
- Electron 27
- SQLite3
- bcryptjs (password hashing)

## 🚀 Running the System

```bash
# Install dependencies (first time)
npm install

# Start the application
npm start

# Build for distribution
npm run build
```

## 📝 Creating New Users

1. Login with admin credentials
2. Click "+ Add New User" button
3. Fill in the form:
   - **Username**: minimum 3 characters (unique)
   - **Password**: minimum 6 characters
   - **Full Name**: user's display name
   - **Role**: select from available roles
4. Click "Create User"
5. User appears instantly in the users table

## 🛡️ User Management Operations

### Create User
- Click "+ Add New User"
- Complete form with validation
- Success notification with instant refresh

### View Users
- Users tab shows all system users
- Displays: ID, Username, Full Name, Role, Creation Date
- Real-time updates

### Delete User
- Click "Delete" button next to user
- Confirmation dialog appears
- User removed from system
- Action logged in audit trail

### View Activity
- Click "Logs" tab in sidebar
- See all system activities
- Sorted by most recent first

## 🔍 Troubleshooting

### Issue: Can't login
- Verify credentials: `admin` / `admin123`
- Check if database exists: `app.db`
- Check console for errors (F12)

### Issue: User creation fails
- Username must be unique
- Check form validation messages
- Verify password is 6+ characters

### Issue: Dashboard not loading
- Clear browser cache
- Check localStorage for user session
- Restart application

## 📈 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  fullname TEXT,
  role TEXT DEFAULT 'user',
  active INTEGER DEFAULT 1,
  created_at DATETIME,
  updated_at DATETIME
)
```

### Logs Table
```sql
CREATE TABLE logs (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  action TEXT,
  details TEXT,
  created_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id)
)
```

## 🎓 API Reference (IPC)

Available API methods via `window.electronAPI`:

```javascript
// Authentication
authenticateUser(username, password) → Promise<user>

// User Management
createUser(username, password, fullname, role) → Promise<{id}>
getAllUsers() → Promise<users[]>
getUserById(id) → Promise<user>
updateUser(id, fullname, role) → Promise<{success: true}>
deleteUser(id) → Promise<{success: true}>

// Logging
logAction(userId, action, details) → Promise<{success: true}>
getLogs(limit) → Promise<logs[]>
```

## 📞 Support

For issues or questions:
1. Check TESTING_CHECKLIST.md for verification steps
2. Review console output (F12 in Electron)
3. Verify database file exists: `app.db`
4. Restart application if needed

---

**System Status**: ✅ Fully Operational
**Last Verified**: February 12, 2026
