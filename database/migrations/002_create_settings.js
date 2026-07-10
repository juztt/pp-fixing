/**
 * database/migrations/002_create_settings.js
 * ตาราง settings — เก็บค่าคอนฟิกของระบบ
 */

module.exports = {
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        type TEXT NOT NULL DEFAULT 'text' CHECK(type IN ('text','color','image','select')),
        label TEXT,
        description TEXT,
        options TEXT,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    db.exec(`CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key)`);
  },

  down(db) {
    db.exec(`DROP INDEX IF EXISTS idx_settings_key`);
    db.exec(`DROP TABLE IF EXISTS settings`);
  },
};