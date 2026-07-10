/**
 * database/seeds/004_shop_contact.js
 * ค่า settings สำหรับข้อมูลติดต่อร้าน
 *
 * ใช้แสดงใน:
 * - ใบรับซ่อม (slip) — ชื่อร้าน, ที่อยู่, เบอร์โทร
 * - ใบเสร็จ (ถ้ามีในอนาคต) — เลขประจำตัวผู้เสียภาษี
 * - หน้า public tracking — เวลาทำการ
 */

module.exports = {
  up(db) {
    const defaults = [
      {
        key: 'shop_phone',
        value: '',
        type: 'text',
        label: 'เบอร์โทรร้าน',
        description: 'เบอร์โทรศัพท์ที่แสดงในใบรับซ่อม (เช่น 02-xxx-xxxx)',
        options: null,
      },
      {
        key: 'shop_address',
        value: '',
        type: 'text',
        label: 'ที่อยู่ร้าน',
        description: 'ที่อยู่ร้านที่แสดงในใบรับซ่อม',
        options: null,
      },
      {
        key: 'shop_tax_id',
        value: '',
        type: 'text',
        label: 'เลขประจำตัวผู้เสียภาษี',
        description: 'เลข 13 หลัก สำหรับออกใบเสร็จ',
        options: null,
      },
      {
        key: 'line_official',
        value: '',
        type: 'text',
        label: 'Line@ (Line Official Account)',
        description: '@line_id สำหรับให้ลูกค้าติดต่อ (เช่น @ppfixing)',
        options: null,
      },
      {
        key: 'business_hours',
        value: 'จันทร์ - เสาร์  10:00 - 20:00 น.',
        type: 'text',
        label: 'เวลาทำการ',
        description: 'แสดงในหน้าติดตามงาน และใบรับซ่อม',
        options: null,
      },
      {
        key: 'slip_footer',
        value: 'ขอบคุณที่ใช้บริการ',
        type: 'text',
        label: 'ข้อความท้ายใบรับซ่อม',
        description: 'ข้อความสั้นๆ ที่แสดงด้านล่างของใบ',
        options: null,
      },
    ];

    const stmt = db.prepare(`
      INSERT OR IGNORE INTO settings
        (key, value, type, label, description, options)
      VALUES
        (?, ?, ?, ?, ?, ?)
    `);

    const tx = db.transaction(() => {
      defaults.forEach((item) => {
        stmt.run(
          item.key,
          item.value,
          item.type,
          item.label,
          item.description,
          item.options
        );
      });
    });
    tx();
  },

  down(db) {
    const keys = [
      'shop_phone', 'shop_address', 'shop_tax_id',
      'line_official', 'business_hours', 'slip_footer',
    ];
    const placeholders = keys.map(() => '?').join(',');
    db.prepare(`DELETE FROM settings WHERE key IN (${placeholders})`).run(...keys);
  },
};
