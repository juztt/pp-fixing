/**
 * database/migrations/006_create_job_photos.js
 * สร้างตาราง job_photos — รูปถ่ายสภาพเครื่องก่อน/หลังซ่อม
 *
 * ใช้เก็บ:
 * - path: ที่อยู่ไฟล์ใน uploads/
 * - caption: คำอธิบาย เช่น "ก่อนซ่อม", "หลังซ่อม"
 * - photo_type: ประเภท เช่น 'before' (ก่อนซ่อม) | 'after' (หลังซ่อม) | 'other'
 */

module.exports = {
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS job_photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id INTEGER NOT NULL,
        file_path TEXT NOT NULL,
        file_name TEXT,
        caption TEXT,
        photo_type TEXT NOT NULL DEFAULT 'before' CHECK(photo_type IN ('before','after','other')),
        created_by INTEGER,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    db.exec(`CREATE INDEX IF NOT EXISTS idx_job_photos_job ON job_photos(job_id)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_job_photos_type ON job_photos(photo_type)`);
  },

  down(db) {
    db.exec(`DROP INDEX IF EXISTS idx_job_photos_type`);
    db.exec(`DROP INDEX IF EXISTS idx_job_photos_job`);
    db.exec(`DROP TABLE IF EXISTS job_photos`);
  },
};
