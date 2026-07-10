/**
 * database/migrations/003_create_customers.js
 * สร้างตาราง customers — ข้อมูลลูกค้าที่มารับบริการซ่อม
 *
 * หมายเหตุ:
 * - ใช้เก็บข้อมูลติดต่อของลูกค้า (ชื่อ, เบอร์โทร, แอดเดรส)
 * - phone เป็นสิ่งสำคัญที่สุด — ใช้ค้นหาประวัติการซ่อม
 */

module.exports = {
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        phone2 TEXT,
        line_id TEXT,
        email TEXT,
        address TEXT,
        note TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);

    // ดัชนีสำหรับค้นหาตามเบอร์โทร (เร็วที่สุด)
    db.exec(`CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone)`);
    // ดัชนีสำหรับค้นหาตามชื่อ
    db.exec(`CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name)`);
  },

  down(db) {
    db.exec(`DROP INDEX IF EXISTS idx_customers_name`);
    db.exec(`DROP INDEX IF EXISTS idx_customers_phone`);
    db.exec(`DROP TABLE IF EXISTS customers`);
  },
};
