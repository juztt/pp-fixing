/**
 * database/migrations/007_create_job_status_logs.js
 * สร้างตาราง job_status_logs — ประวัติการเปลี่ยนสถานะของงานซ่อม
 *
 * ใช้เก็บทุกครั้งที่สถานะเปลี่ยน เพื่อให้ทราบว่า "งานนี้อยู่สถานะอะไรเมื่อไหร่"
 */

module.exports = {
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS job_status_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER NOT NULL,
        from_status TEXT,
        to_status TEXT NOT NULL,
        note TEXT,
        changed_by INTEGER,
        changed_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
        FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    db.exec(`CREATE INDEX IF NOT EXISTS idx_job_status_logs_job ON job_status_logs(job_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_job_status_logs_changed_at ON job_status_logs(changed_at)`);
  },

  down(db) {
    db.exec(`DROP INDEX IF EXISTS idx_job_status_logs_changed_at`);
    db.exec(`DROP INDEX IF EXISTS idx_job_status_logs_job`);
    db.exec(`DROP TABLE IF EXISTS job_status_logs`);
  },
};
