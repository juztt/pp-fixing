# DATABASE.md — ฐานข้อมูล

---

## Database Engine

| รายการ | ค่า |
|--------|-----|
| Engine | SQLite |
| Driver | better-sqlite3 |
| เวอร์ชัน | 12.11.1 |
| API | Synchronous |
| Journal Mode | WAL (Write-Ahead Logging) |
| Foreign Keys | ON |
| Busy Timeout | 5000ms |

---

## Location

| รายการ | Path |
|--------|------|
| Default | `./data/database.sqlite` |
| Environment | `DB_PATH` in `.env` |
| Docker/Coolify | `/app/data/database.sqlite` |

---

## Tables

### users

ตารางสำหรับเก็บข้อมูลผู้ใช้

```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  full_name TEXT,
  email TEXT UNIQUE,
  role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
)
```

| Column | Type | Constraints | คำอธิบาย |
|-------|------|-------------|----------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | ID ผู้ใช้ |
| username | TEXT | UNIQUE, NOT NULL | ชื่อผู้ใช้ (login) |
| password | TEXT | NOT NULL | รหัสผ่าน (hash bcrypt) |
| full_name | TEXT | — | ชื่อ-นามสกุล |
| email | TEXT | UNIQUE | อีเมล |
| role | TEXT | NOT NULL, DEFAULT 'user' | บทบาท (user/admin) |
| is_active | INTEGER | NOT NULL, DEFAULT 1 | สถานะ (1=เปิด, 0=ปิด) |
| last_login_at | TEXT | — | เวลาเข้าสู่ระบบล่าสุด |
| created_at | TEXT | NOT NULL, DEFAULT now | วันที่สร้าง |
| updated_at | TEXT | NOT NULL, DEFAULT now | วันที่แก้ไขล่าสุด |

**Indexes:**
```sql
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
```

---

### settings

ตารางสำหรับเก็บค่าตั้งค่าระบบ

```sql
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
```

| Column | Type | Constraints | คำอธิบาย |
|-------|------|-------------|----------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | ID |
| key | TEXT | UNIQUE, NOT NULL | ชื่อ setting |
| value | TEXT | — | ค่า setting |
| type | TEXT | NOT NULL, DEFAULT 'text' | ประเภท (text/color/image/select) |
| label | TEXT | — | ข้อความ label |
| description | TEXT | — | คำอธิบาย |
| options | TEXT | — | ตัวเลือก (JSON) |
| updated_at | TEXT | NOT NULL, DEFAULT now | วันที่แก้ไขล่าสุด |

**Indexes:**
```sql
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key)
```

**Default Settings:**

| Key | Value | Type | Label |
|-----|-------|------|-------|
| shop_name | ร้านค้าของฉัน | text | ชื่อร้าน |
| logo_url | (ว่างเปล่า) | image | โลโก้ |
| primary_color | #0ea5e9 | color | สีหลัก |
| theme | light | select | ธีม |

---

### _migrations

ตารางเก็บประวัติการรัน migrations

```sql
CREATE TABLE IF NOT EXISTS _migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  run_at TEXT DEFAULT (datetime('now'))
)
```

| Column | Type | Constraints | คำอธิบาย |
|-------|------|-------------|----------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | ID |
| name | TEXT | UNIQUE, NOT NULL | ชื่อ migration file |
| run_at | TEXT | DEFAULT now | วันที่รัน |

---

### _seeds

ตารางเก็บประวัติการรัน seeds

```sql
CREATE TABLE IF NOT EXISTS _seeds (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  run_at TEXT DEFAULT (datetime('now'))
)
```

| Column | Type | Constraints | คำอธิบาย |
|-------|------|-------------|----------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT | ID |
| name | TEXT | UNIQUE, NOT NULL | ชื่อ seed file |
| run_at | TEXT | DEFAULT now | วันที่รัน |

---

## Relationship

```
┌──────────┐
│  users   │
├──────────┤
│ id (PK)  │
│ username │ ← UNIQUE
│ email    │ ← UNIQUE
│ role     │ ← ENUM('user','admin')
└──────────┘

┌──────────┐
│ settings │
├──────────┤
│ id (PK)  │
│ key      │ ← UNIQUE
│ value    │
│ type     │ ← ENUM('text','color','image','select')
└──────────┘
```

**ความสัมพันธ์:**
- users และ settings ไม่มีความสัมพันธ์กันโดยตรง
- ทั้งสองตารางเป็น independent tables

---

## Migration

### Migration Files

| ไฟล์ | คำอธิบาย |
|------|----------|
| `001_create_users.js` | สร้างตาราง users |
| `002_create_settings.js` | สร้างตาราง settings |

### วิธีรัน Migration

```bash
# รัน migrations ทั้งหมดที่ยังไม่ได้รัน
npm run migrate

# หรือรันตรงๆ
node database/migrate.js
```

### Migration Structure

```js
module.exports = {
  up(db) {
    // สร้างตาราง/เพิ่ม column
  },
  down(db) {
    // ย้อนกลับ (ลบตาราง/column)
  }
};
```

### หลักการ

- ❌ ห้ามแก้ไข migration ที่รันไปแล้ว
- ✅ สร้าง migration ใหม่สำหรับการเปลี่ยนแปลง
- ✅ migration ต้องมีทั้ง `up()` และ `down()`
- ✅ เรียงลำดับไฟล์ตามชื่อ (001, 002, ...)

---

## Seed

### Seed Files

| ไฟล์ | คำอธิบาย |
|------|----------|
| `001_admin_user.js` | สร้าง admin user |
| `002_default_settings.js` | สร้าง default settings |

### วิธีรัน Seed

```bash
# รัน seeds ทั้งหมดที่ยังไม่ได้รัน
npm run seed

# หรือรันตรงๆ
node database/seed.js
```

### Default Admin User

| รายการ | ค่า |
|--------|-----|
| Username | `admin` |
| Password | `admin123` |
| Email | `admin@pp-framework.local` |
| Full Name | ผู้ดูแลระบบ |
| Role | admin |
| is_active | 1 |

**หมายเหตุ**: ค่าเหล่านี้สามารถเปลี่ยนได้ผ่าน Environment Variables:
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `ADMIN_EMAIL`
- `ADMIN_FULLNAME`

---

## Backup

### วิธี Backup

1. **ผ่านหน้าเว็บ**: ไปที่ `/backup` → กดปุ่ม "ดาวน์โหลด Backup"
2. **ผ่าน command line**: Copy ไฟล์ `data/database.sqlite`

### วิธี Restore

1. ไปที่ `/backup`
2. เลือกไฟล์ `.sqlite` หรือ `.db`
3. กดปุ่ม "กู้คืน"
4. ระบบจะ redirect ไปหน้า login

**หมายเหตุ**: หลัง restore ต้อง restart app

### Backup File Format

- นามสกุล: `.sqlite` หรือ `.db`
- Format: SQLite 3

---

## Restore

### ข้อกำหนดของไฟล์ Restore

1. ต้องเป็นไฟล์ SQLite เท่านั้น
2. Header ต้องขึ้นต้นด้วย `SQLite format 3`
3. นามสกิล `.sqlite` หรือ `.db`

### ขั้นตอน Restore

```js
// ตรวจสอบ SQLite header
const header = buffer.toString('utf8');
if (!header.startsWith('SQLite format 3')) {
  throw new Error('ไฟล์ไม่ใช่ฐานข้อมูล SQLite ที่ถูกต้อง');
}

// ปิด DB ปัจจุบัน
dbManager.close();

// Copy ไฟล์ backup ทับไฟล์ปัจจุบัน
fs.copyFileSync(backupFilePath, config.dbPath);
```

---

## Best Practices

1. **Backup สม่ำเสมอ** — backup ก่อน deploy ทุกครั้ง
2. **ทดสอบ Restore** — ทดสอบ restore ใน local ก่อน
3. **เก็บไฟล์ backup** — เก็บ backup files อย่างน้อย 7 วัน
4. **ใช้ Persistent Storage** — ใน Docker/Coolify ต้อง mount `/app/data`
5. **ห้ามแก้ไข migration** — สร้าง migration ใหม่เสมอ
