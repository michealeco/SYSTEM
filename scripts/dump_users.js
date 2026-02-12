const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, '..', 'app.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) { console.error('Failed to open DB:', err); process.exit(1); }
});

db.all('SELECT id, username, fullname, role, active, created_at, updated_at FROM users ORDER BY id DESC', (err, rows) => {
  if (err) { console.error('Query error:', err); process.exit(1); }
  console.log('Users:');
  rows.forEach(r => console.log(r));
  db.close();
});
