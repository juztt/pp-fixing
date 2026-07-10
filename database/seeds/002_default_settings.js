/**
 * database/seeds/002_default_settings.js
 * ค่า settings เริ่มต้นของระบบ
 */

module.exports = {
  up(db) {
    const defaults = [
      {
        key: 'shop_name',
        value: 'ร้านค้าของฉัน',
        type: 'text',
        label: 'ชื่อร้าน',
        description: 'ชื่อที่แสดงในหัวข้อและ sidebar',
        options: null,
      },
      {
        key: 'logo_url',
        value: '',
        type: 'image',
        label: 'โลโก้',
        description: 'URL ของรูปโลโก้ (ทิ้งว่างไว้ใช้ค่าเริ่มต้น)',
        options: null,
      },
      {
        key: 'primary_color',
        value: '#0ea5e9',
        type: 'color',
        label: 'สีหลัก (Primary Color)',
        description: 'สีที่ใช้เป็นสีหลักของระบบ',
        options: null,
      },
      {
        key: 'theme',
        value: 'light',
        type: 'select',
        label: 'ธีม (Theme)',
        description: 'รูปแบบการแสดงผลของระบบ (light/dark/auto)',
        options: JSON.stringify([
          { value: 'light', label: 'Light (สว่าง)' },
          { value: 'dark', label: 'Dark (มืด)' },
          { value: 'auto', label: 'Auto (ตามระบบ)' },
        ]),
      },
    ];

    // ใช้ positional params ตรงๆ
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
    db.prepare('DELETE FROM settings').run();
  },
};