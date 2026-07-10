# Database Standard

## Engine

- **SQLite only** ผ่าน `better-sqlite3` (synchronous API — เร็วกว่า, โค้ดง่ายกว่า)

## กฎทั่วไป

- ทุกตารางต้องมีคอลัมน์: `id`, `created_at`, `updated_at`
- ทุก migration ต้องมี `up()` และ `down()`
- **ห้ามลบ migration** ที่เคยรันไปแล้ว — สร้าง migration ใหม่แทน
- ใช้ `EXEC` แทน string concat — ห้าม parameterize ชื่อ table/column
- Foreign keys = ON
- WAL mode

## ตัวอย่าง migration

```js
// database/migrations/003_add_phone_to_users.js
module.exports = {
  up(db) {
    db.exec(`ALTER TABLE users ADD COLUMN phone TEXT`);
  },
  down(db) {
    // SQLite ไม่ support DROP COLUMN ในบาง version
    // ใช้ backup + recreate แทน
  }
};
```

## ตัวอย่าง seed

```js
// database/seeds/003_default_roles.js
module.exports = {
  up(db) {
    db.prepare(`INSERT OR IGNORE INTO roles (id, name) VALUES (?, ?)`).run(1, 'admin');
  },
  down(db) {
    db.prepare(`DELETE FROM roles WHERE id = ?`).run(1);
  }
};
```
