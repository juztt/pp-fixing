/**
 * database/seeds/003_default_job_statuses.js
 * สถานะงานซ่อมเริ่มต้น — ใช้ได้เลยหลังติดตั้ง
 *
 * สถานะที่ pre-defined ไว้:
 * - received        : รับเครื่องแล้ว (สถานะเริ่มต้น)
 * - diagnosing      : กำลังตรวจเช็คอาการ
 * - waiting_parts   : รออะไหล่
 * - repairing       : กำลังซ่อม
 * - ready           : ซ่อมเสร็จ รอส่งมอบ (terminal)
 * - delivered       : ส่งมอบแล้ว (terminal)
 * - cancelled       : ยกเลิก/คืนเครื่อง (terminal)
 */

module.exports = {
  up(db) {
    const defaults = [
      {
        code: 'received',
        label: 'รับเครื่องแล้ว',
        color: 'info',
        sort: 10,
        is_terminal: 0,
      },
      {
        code: 'diagnosing',
        label: 'กำลังตรวจเช็ค',
        color: 'warning',
        sort: 20,
        is_terminal: 0,
      },
      {
        code: 'waiting_parts',
        label: 'รออะไหล่',
        color: 'warning',
        sort: 30,
        is_terminal: 0,
      },
      {
        code: 'repairing',
        label: 'กำลังซ่อม',
        color: 'primary',
        sort: 40,
        is_terminal: 0,
      },
      {
        code: 'ready',
        label: 'ซ่อมเสร็จ รอส่งมอบ',
        color: 'success',
        sort: 50,
        is_terminal: 0,
      },
      {
        code: 'delivered',
        label: 'ส่งมอบแล้ว',
        color: 'success',
        sort: 60,
        is_terminal: 1,
      },
      {
        code: 'cancelled',
        label: 'ยกเลิก/คืนเครื่อง',
        color: 'danger',
        sort: 70,
        is_terminal: 1,
      },
    ];

    const stmt = db.prepare(`
      INSERT OR IGNORE INTO job_statuses
        (code, label, color, sort, is_active, is_terminal)
      VALUES
        (?, ?, ?, ?, 1, ?)
    `);

    const tx = db.transaction(() => {
      defaults.forEach((item) => {
        stmt.run(item.code, item.label, item.color, item.sort, item.is_terminal);
      });
    });
    tx();
  },

  down(db) {
    const codes = [
      'received', 'diagnosing', 'waiting_parts',
      'repairing', 'ready', 'delivered', 'cancelled',
    ];
    const placeholders = codes.map(() => '?').join(',');
    db.prepare(`DELETE FROM job_statuses WHERE code IN (${placeholders})`).run(...codes);
  },
};
