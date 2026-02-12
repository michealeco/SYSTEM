# Role-Based System - Quick Reference

## 🎯 Two Different Systems Now Available

### ✅ What Changed?
The system now has **separate dashboards** for different user types:
- **Admins** → See user management & logs
- **Users/Staff** → See personal profile & documents

---

## 🔐 Default Accounts

### Admin Account
```
Username: admin
Password: admin123
Dashboard: Admin Panel (full control)
```

### Create Test Users
Use admin account to create:
- Regular users (role: `user`)
- Staff members (role: `staff`)
- Other admins (role: `admin`)

---

## 👨‍💼 Admin Dashboard

### Access
- **Login as**: admin / admin123
- **Redirects to**: `dashboard.html`
- **Shows**: Admin Panel

### Features
```
📊 Manage Users
   ├─ Create new users
   ├─ View all users
   ├─ Delete users
   └─ Assign roles

📋 Activity Logs
   ├─ View all activities
   ├─ See timestamps
   └─ Track user actions

⚙️ Settings
   └─ System configuration
```

---

## 👤 User Dashboard

### Access
- **Login as**: Any user or staff account
- **Redirects to**: `user-dashboard.html`
- **Shows**: User Portal

### Features
```
👤 My Profile
   ├─ View personal info
   ├─ Change password
   └─ Account status

📄 My Documents
   └─ View personal documents

📋 My Requests
   └─ Track submitted requests

⚙️ Settings
   ├─ Email notifications
   ├─ Enable 2FA
   └─ Account settings
```

---

## 📊 Role Types

| Role | Dashboard | Permissions |
|------|-----------|-------------|
| `super_admin` | Admin | Full system access |
| `admin` | Admin | Full system access |
| `staff` | User | Personal account only |
| `user` | User | Personal account only |

---

## 🚀 Testing the System

### Test 1: Admin Login
```
1. Start app: npm start
2. Username: admin
3. Password: admin123
4. Expected: Admin dashboard opens
```

### Test 2: Create Staff User
```
1. In admin dashboard
2. Click "+ Add New User"
3. Username: staff1
4. Password: staff123
5. Full Name: Test Staff
6. Role: staff
7. Click "Create User"
```

### Test 3: User Login
```
1. Logout from admin account
2. Username: staff1
3. Password: staff123
4. Expected: User dashboard opens
```

### Test 4: Access Control
```
1. Logout
2. Open user-dashboard.html directly in browser
3. Expected: Redirected to login
4. Reason: No active session
```

---

## 🔒 Security Rules

### Admins
- ✅ Can access admin dashboard
- ❌ Cannot access user portal
- ✅ Full user management
- ✅ View all activity

### Users/Staff
- ✅ Can access user portal
- ❌ Cannot access admin dashboard
- ❌ Cannot create users
- ❌ Cannot view other users

---

## 💻 URLs

| Page | URL | Who Can Access |
|------|-----|----------------|
| Login | `index.html` | Everyone |
| Admin Dashboard | `dashboard.html` | Admin/SuperAdmin |
| User Portal | `user-dashboard.html` | User/Staff |

---

## 📝 File Reference

### Core Files
- `index.html` - Login page (all users)
- `dashboard.html` - Admin panel
- `user-dashboard.html` - User portal
- `renderer.js` - Smart login redirect
- `dashboard.js` - Admin access control
- `user-dashboard.js` - User access control

### Documentation
- `ROLE_BASED_SYSTEM.md` - This file
- `SUPERADMIN_GUIDE.md` - Admin features
- `VERIFICATION_REPORT.md` - System verification

---

## 🎓 Creating Users

### As Admin:
1. Login to admin dashboard
2. Click "+ Add New User"
3. Fill form with:
   - Username (3+ chars)
   - Password (6+ chars)
   - Full Name
   - Role (choose from dropdown)
4. Click "Create User"
5. New user appears in users list

### Available Roles:
- `user` - Regular user access
- `staff` - Staff member access
- `admin` - Administrator access
- `super_admin` - Full control

---

## 🔄 Switching Between Dashboards

### Method 1: Logout & Login
1. Click "Logout" button
2. Login with different role
3. Directed to appropriate dashboard

### Method 2: Different Browser Tab
1. Open new tab with login page
2. Login with different role
3. Each tab has separate session

---

## ❓ Troubleshooting

### Can't Access Admin Dashboard?
- Check if logged in as admin/super_admin
- Check role in admin panel
- Create admin account if needed

### Can't Access User Dashboard?
- Check if logged in as user/staff
- Check role assignment
- Logout and login again

### Page Not Loading?
- Clear browser cache
- Check console (F12)
- Restart app (npm start)

---

## 🎯 Summary

| User Type | Login | Dashboard | Features |
|-----------|-------|-----------|----------|
| Admin | admin/admin123 | Admin Panel | Full control |
| User | Create in admin | User Portal | Personal only |
| Staff | Create in admin | User Portal | Personal only |

---

**🎉 Role-Based System Active!**

Start with admin account, create other users, and test the system.

