import sqlite3 from "sqlite3";
import path from "path";
const dbPath = path.join(process.cwd(), "src/db/echo.db");
const db = new sqlite3.Database(dbPath);
// Initialize database
db.serialize(() => {
    db.run("PRAGMA foreign_keys = ON;");
    db.run("PRAGMA journal_mode = WAL;");
    // Create users table if it doesn't exist
    db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    alias TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  )`);
});
export default db;
//# sourceMappingURL=database.js.map