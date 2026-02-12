const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const username = process.argv[2];
const newPassword = process.argv[3] || 'password123';
if (!username) { console.error('Usage: node set_password.js <username> [newPassword]'); process.exit(1); }

const dbPath = path.join(__dirname, '..', 'app.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) { console.error('DB open error', err); process.exit(1); }
});

const hash = bcrypt.hashSync(newPassword, 10);

db.run('UPDATE users SET password = ? WHERE username = ?', [hash, username], function(err) {
  if (err) { console.error('Update error', err); process.exit(1); }
  console.log(`Updated password for ${username}, rows affected: ${this.changes}`);
  db.close();
});
