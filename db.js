const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.resolve(__dirname, "finance.sqlite");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Could not connect to database", err);
  } else {
    console.log("Connected to SQLite database");
  }
});

// Promise wrappers
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      resolve(rows);
    });
  });
};

const queryGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      resolve(row);
    });
  });
};

const queryRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      resolve(this); // returns an object with lastID and changes
    });
  });
};

const initDb = async () => {
  try {
    await queryRun(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'VIEWER', -- VIEWER, ANALYST, MANAGER, ADMIN
        is_active INTEGER NOT NULL DEFAULT 1
      )
    `);

    await queryRun(`
      CREATE TABLE IF NOT EXISTS records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL,
        type TEXT NOT NULL, -- INCOME, EXPENSE
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        notes TEXT,
        created_by INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users (id)
      )
    `);

    // Create an initial admin user if no users exist
    const users = await queryGet('SELECT COUNT(*) as count FROM users');
    if (users.count === 0) {
      const bcrypt = require("bcryptjs");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await queryRun(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
        ["admin", hashedPassword, "ADMIN"]
      );
      console.log("Created default admin user (admin / admin123)");
    }
  } catch (err) {
    console.error("Error initializing schema:", err);
  }
};

module.exports = {
  db,
  query,
  queryGet,
  queryRun,
  initDb,
};
