# Role-Based System Architecture

## 🎯 System Overview

The Sanoguniang Bayan ng Talisay management system now has **two separate dashboard systems** based on user roles:

### 1️⃣ **Admin/SuperAdmin Dashboard** (`dashboard.html`)
### 2️⃣ **User/Staff Portal** (`user-dashboard.html`)

---

## 👥 User Roles & Access

### **Admin & Super Admin** 
- **Role Values**: `admin`, `super_admin`
- **Dashboard**: `dashboard.html`
- **Access**: `FULL SYSTEM CONTROL`

#### Features:
- ✅ Create new users
- ✅ View all users
- ✅ Delete users
- ✅ View activity logs
- ✅ System settings
- ✅ Manage user roles

### **User & Staff**
- **Role Values**: `user`, `staff`
- **Dashboard**: `user-dashboard.html`
- **Access**: `PERSONAL ACCOUNT ONLY`

#### Features:
- ✅ View own profile
- ✅ Change password
- ✅ View my documents
- ✅ View my requests
- ✅ Account settings

---

## 📊 Login Flow

```
Login Page (index.html)
    ↓
Authenticate User
    ↓
Check User Role
    ├─→ admin/super_admin? → Admin Dashboard (dashboard.html)
    └─→ user/staff?        → User Portal (user-dashboard.html)
```

---

## 🔐 Access Control

### Admin/SuperAdmin Cannot:
- ❌ Access user portal
- ❌ Login to user dashboard

### User/Staff Cannot:
- ❌ Access admin dashboard
- ❌ Create/edit/delete users
- ❌ View activity logs
- ❌ View other user information
- ❌ Manage system settings

---

## 📁 New Files Created

| File | Purpose |
|------|---------|
| `user-dashboard.html` | User portal interface |
| `user-dashboard.js` | User dashboard logic |
| Updated `renderer.js` | Smart login redirect |
| Updated `dashboard.js` | Admin-only access control |

---

## 💻 Admin Dashboard (`dashboard.html`)

### Menu Items:
1. **👥 Manage Users** - Create, view, delete users
2. **📋 Activity Logs** - View system audit trail
3. **⚙️ Settings** - System configuration

### Capabilities:
- Create unlimited users
- Assign roles (user, staff, admin, super_admin)
- Delete user accounts
- Monitor all activities
- Track system usage

---

## 💻 User Dashboard (`user-dashboard.html`)

### Menu Items:
1. **👤 My Profile** - View and manage personal info
2. **📄 My Documents** - View personal documents
3. **📋 My Requests** - Track submitted requests
4. **⚙️ Settings** - Account preferences

### Capabilities:
- View profile information
- Change password
- Upload documents (future)
- Submit requests (future)
- Manage email notifications
- Enable 2FA (future)

---

## 🔒 Security Features

### Role Verification
- Each dashboard verifies user role on load
- Redirects unauthorized users to login
- Prevents direct URL access to wrong dashboard

### Session Management
- User stored in `localStorage`
- Session cleared on logout
- Auto-redirect if session expires

### Access Control
- `dashboard.js` - Only admin/super_admin
- `user-dashboard.js` - Only user/staff
- Cross-role access prevented

---

## 📊 Test Scenarios

### Scenario 1: Admin Login
```
1. Login: admin / admin123
2. Role: super_admin
3. Expected: Redirected to dashboard.html
4. Access: Full admin features
```

### Scenario 2: Staff Login
```
1. Create user: 
   - Username: staff1
   - Password: staff123
   - Role: staff
2. Login with staff1/staff123
3. Expected: Redirected to user-dashboard.html
4. Access: Personal profile only
```

### Scenario 3: Try Admin Access
```
1. User/Staff attempts direct access to dashboard.html
2. Expected: Alert + redirect to index.html
3. Access: Denied
```

### Scenario 4: Try User Portal as Admin
```
1. Admin attempts direct access to user-dashboard.html
2. Expected: Alert + redirect to index.html
3. Access: Denied
```

---

## 🚀 User Creation for Testing

### Create Admin User
```
Username: admin2
Password: admin123
Full Name: Second Administrator
Role: admin
```

### Create Staff User
```
Username: staff1
Password: staff123
Full Name: Staff Member
Role: staff
```

### Create Regular User
```
Username: user1
Password: user123
Full Name: Regular User
Role: user
```

---

## 🛠️ How Role-Based Redirect Works

### In `renderer.js` (Login Handler)
```javascript
if (user.role === 'admin' || user.role === 'super_admin') {
  window.location.href = 'dashboard.html';
} else {
  window.location.href = 'user-dashboard.html';
}
```

### In `dashboard.js` (Admin Dashboard)
```javascript
if (storedUser.role !== 'admin' && storedUser.role !== 'super_admin') {
  // Redirect non-admins
  window.location.href = 'index.html';
}
```

### In `user-dashboard.js` (User Portal)
```javascript
if (storedUser.role !== 'user' && storedUser.role !== 'staff') {
  // Redirect non-users
  window.location.href = 'index.html';
}
```

---

## 📋 Feature Comparison

| Feature | Admin | Staff | User |
|---------|-------|-------|------|
| Create Users | ✅ | ❌ | ❌ |
| View All Users | ✅ | ❌ | ❌ |
| Delete Users | ✅ | ❌ | ❌ |
| View Activity Logs | ✅ | ❌ | ❌ |
| Manage Settings | ✅ | ❌ | ❌ |
| View Own Profile | ✅ | ✅ | ✅ |
| Change Password | ✅ | ✅ | ✅ |
| View Documents | ✅ | ✅ | ✅ |
| Submit Requests | ✅ | ✅ | ✅ |

---

## 🔄 Logout & Login Again

### Process
1. User clicks "Logout"
2. Session cleared from `localStorage`
3. Redirected to login page
4. Can login with different role
5. Dashboard adjusts based on new role

---

## 🎯 Future Enhancements

### For Admin:
- [ ] Bulk user import
- [ ] User statistics
- [ ] Export activity logs
- [ ] System health monitoring

### For Users:
- [ ] Document upload/download
- [ ] Request submission system
- [ ] Notifications
- [ ] 2FA setup
- [ ] Password reset via email

---

## 🔧 Database Queries by Role

### Admin Can Query:
- All users in the system
- All activity logs
- System settings
- User statistics

### User Can Query:
- Own profile only
- Own documents
- Own requests
- Own activity

---

## ✅ Verification Checklist

- [x] Admin login works
- [x] User login works
- [x] Role-based redirect functional
- [x] Access control enforced
- [x] Two separate dashboards
- [x] Proper UI for each role
- [x] Logout returns to login
- [x] Cross-role access blocked

---

## 📞 Support

**Default Credentials:**
- Admin: `admin` / `admin123`
- Create other users via admin dashboard

**Testing:**
1. Login as admin
2. Create test users with different roles
3. Logout and login as different users
4. Verify appropriate dashboard appears

---

**Status**: ✅ Role-Based System Implemented
**Date**: February 12, 2026
**System**: Sanoguniang Bayan ng Talisay
