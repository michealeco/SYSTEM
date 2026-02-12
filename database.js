const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'app.db');

// Open or create database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Create users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        fullname TEXT,
        role TEXT DEFAULT 'user',
        active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating users table:', err);
      else console.log('Users table initialized');
    });

    // Create logs table for audit trail
    db.run(`
      CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action TEXT,
        details TEXT,
        ip_address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `, (err) => {
      if (err) console.error('Error creating logs table:', err);
      else console.log('Logs table initialized');
    });

    // Insert default admin user if not exists
    const hashedPassword = bcrypt.hashSync('admin', 10);
    db.run(
      `INSERT OR IGNORE INTO users (username, password, fullname, role) VALUES (?, ?, ?, ?)`,
      ['admin', hashedPassword, 'Administrator', 'super_admin'],
      (err) => {
        if (err) console.error('Error inserting default user:', err);
        else console.log('Default admin user ready');
      }
    );
  });
}

// Database methods
const dbMethods = {
  // Authenticate user
  authenticateUser: (username, password, callback) => {
    // Case-insensitive username lookup and require active account
    db.get(
      'SELECT * FROM users WHERE username = ? COLLATE NOCASE',
      [username],
      (err, user) => {
        if (err) return callback(err);
        if (!user) return callback(null, null);
        if (user.active === 0) return callback(new Error('Account inactive'));
        if (bcrypt.compareSync(password, user.password)) return callback(null, user);
        return callback(null, null);
      }
    );
  },

  // Create new user
  createUser: (username, password, fullname, role = 'user', callback) => {
    // Validate input
    if (!username || username.length < 3) {
      return callback(new Error('Username must be at least 3 characters'));
    }
    if (!password || password.length < 6) {
      return callback(new Error('Password must be at least 6 characters'));
    }
    if (!fullname || fullname.length < 2) {
      return callback(new Error('Full name is required'));
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    db.run(
      'INSERT INTO users (username, password, fullname, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, fullname, role],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            callback(new Error('Username already exists'));
          } else {
            callback(err);
          }
        } else {
          callback(null, { id: this.lastID });
        }
      }
    );
  },

  // Get all users
  getAllUsers: (callback) => {
    // Only return active users
    db.all(
      'SELECT id, username, fullname, role, created_at FROM users WHERE active = 1 ORDER BY id DESC',
      callback
    );
  },

  // Get all users including inactive (admin view)
  getAllUsersIncludingInactive: (callback) => {
    db.all(
      'SELECT id, username, fullname, role, active, created_at FROM users ORDER BY id DESC',
      callback
    );
  },

  // Get user by ID
  getUserById: (id, callback) => {
    // Only return active users
    db.get('SELECT id, username, fullname, role, created_at FROM users WHERE id = ? AND active = 1', [id], callback);
  },

  // Update user
  updateUser: (id, fullname, role, callback) => {
    db.run(
      'UPDATE users SET fullname = ?, role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [fullname, role, id],
      callback
    );
  },

  // Delete user (hard delete)
  deleteUser: (id, callback) => {
    db.run('DELETE FROM users WHERE id = ?', [id], callback);
  },

  // Reactivate user
  reactivateUser: (id, callback) => {
    db.run('UPDATE users SET active = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id], callback);
  },

  // Log action
  logAction: (userId, action, details, callback) => {
    db.run(
      'INSERT INTO logs (user_id, action, details) VALUES (?, ?, ?)',
      [userId, action, details],
      callback
    );
  },

  // Get logs
  getLogs: (limit = 100, callback) => {
    db.all(
      'SELECT l.*, u.username FROM logs l LEFT JOIN users u ON l.user_id = u.id ORDER BY l.created_at DESC LIMIT ?',
      [limit],
      callback
    );
  }
};

module.exports = { db, dbMethods };
