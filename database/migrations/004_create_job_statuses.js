/**
 * database/migrations/004_create_job_statuses.js
 * สร้างตาราง job_statuses — สถานะงานซ่อม (แบบที่ปรับแต่งได้)
 *
 * หมายเหตุ:
 * - code ใช้อ้างอิงในระบบ (ต้องเป็น unique)
 * - label ใช้แสดงผล
 * - color ใช้แสดงสีของ badge
 * - sort ใช้เรียงลำดับใน dropdown/filter
 * - is_active ปิดสถานะที่ไม่ใช้แล้ว โดยไม่ลบ (เพื่อไม่กระทบประวัติงานเก่า)
 * - is_terminal หมายถึง สถานะสุดท้าย เช่น ซ่อมเสร็จ/คืนเครื่อง (ไม่ให้เปลี่ยนต่อ)
 */

module.exports = {
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS job_statuses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        label TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT 'gray',
        sort INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
        is_terminal INTEGER NOT NULL DEFAULT 0 CHECK(is_terminal IN (0,1)),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    db.exec(`CREATE INDEX IF NOT EXISTS idx_job_statuses_active ON job_statuses(is_active)`);
    db.exec(`CREATE INDEX IF NOT EXISTS idx_job_statuses_sort ON job_statuses(sort)`);
  },

  down(db) {
    db.exec(`DROP INDEX IF EXISTS idx_job_statuses_sort`);
    db.exec(`DROP INDEX IF EXISTS idx_job_statuses_active`);
    db.exec(`DROP TABLE IF EXISTS job_statuses`);
  },
};
