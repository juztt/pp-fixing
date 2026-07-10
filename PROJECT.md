# PROJECT.md — สมองของโปรเจกต์

> เอกสารนี้เป็นแหล่งข้อมูลหลักของ PP Framework
> ทุกครั้งที่มีการเปลี่ยนแปลง ต้องอัปเดตเอกสารนี้ด้วย

---

## Project Overview

**ชื่อ**: PP Framework
**เวอร์ชัน**: 3.0.0
**คำอธิบาย**: ฐาน (Foundation) สำหรับ Web App ทุกโปรเจกต์ในอนาคต — ออกแบบให้ Mobile First, Responsive, ใช้ภาษาไทยทั้งหมด

**วัตถุประสงค์**:
- เป็น starting point สำหรับ web app ทุกประเภท
- รองรับร้านค้าออนไลน์, POS, ระบบจัดการคลังสินค้า
- พร้อมใช้งานจริง (Production Ready) ด้วย infrastructure ครบถ้วน

---

## Current Version

| รายการ | ค่า |
|--------|-----|
| Version | 3.0.0 |
| วันที่ปล่อย | 2026-07-09 |
| สถานะ | Production Ready |

---

## Current Status

### เสร็จแล้ว (Phase 3)

- ✅ Component System (12 components)
- ✅ Theme Engine (light/dark/auto + 5 primary colors)
- ✅ Menu System (auto filter by permission)
- ✅ Permission System (19 permission keys)
- ✅ Module Loader (auto-scan modules/)
- ✅ Helper System (format, string, flash)
- ✅ Standard Response (success/error/validation/notFound/forbidden/unauthorized)
- ✅ Validation Helper (rule-based)
- ✅ Logger แยกหมวด (6 categories)
- ✅ Routes แยกไฟล์ (users, backup, data, upload, logs)
- ✅ Backup/Restore Database
- ✅ Import/Export JSON/CSV
- ✅ File Upload
- ✅ Log Viewer

### ยังไม่มี

- ❌ API REST
- ❌ Email Service
- ❌ WebSocket / Real-time
- ❌ Multi-language (i18n)
- ❌ File Manager UI
- ❌ Activity Log
- ❌ Audit Trail
- ❌ Two-Factor Authentication
- ❌ Password Reset
- ❌ User Registration
- ❌ Role Management UI

---

## Architecture

### MVC Pattern

```
Request
  → routes/          (กำหนด URL + method)
    → middleware/    (auth, validate)
      → controllers/ (รับ req, เรียก service, ส่ง res)
        → services/  (business logic)
          → models/ (query ฐานข้อมูล)
```

### หลักการ

- **Controller**: ห้ามมี SQL — ส่งต่อไป service
- **Model**: ห้ามมี business logic — เป็นแค่ query
- **Service**: ห้ามเรียก `req`/`res` โดยตรง
- **Route**: ห้ามมี logic ยาว — แค่ map URL ไป controller

---

## Folder Structure

```
pp-framework/
├── app.js                     # Entry point
├── config/                    # ค่าคอนฟิก
│   ├── index.js               # ค่าหลัก
│   ├── theme.js               # Theme Engine
│   ├── menu.js                # Sidebar menu
│   └── permissions.js         # Permission system
├── controllers/               # 9 controllers
├── core/                      # Core (moduleLoader)
├── database/                  # SQLite + migrations + seeds
├── helpers/                   # 3 helpers (format, string, flash)
├── middleware/                # 4 middleware (auth, errorHandler, requestLogger, upload)
├── models/                    # 2 models (User, Setting)
├── routes/                    # 6 route files (index, users, backup, data, upload, logs)
├── services/                  # 6 services (auth, backup, data, log, setting, user)
├── utils/                     # 3 utils (logger, response, validation)
├── modules/                   # Plugin directory (empty by default)
├── public/                    # Static assets (CSS, JS, images)
├── views/                     # EJS templates (31 files)
├── uploads/                   # Uploaded files
├── logs/                      # Log files
└── data/                      # SQLite database
```

---

## Current Features

### Authentication
- Login / Logout
- Session-based (express-session)
- Password hash with bcryptjs
- Login attempt logging

### User Management
- CRUD (Create, Read, Update, Delete)
- Change password
- Toggle active/inactive
- Role-based (admin, user)
- Search and filter

### Settings
- Shop name
- Logo URL
- Theme (light/dark/auto)
- Primary color (5 colors)

### Data Management
- Export to JSON/CSV
- Import from JSON/CSV
- List tables

### File Upload
- Image upload
- File upload
- Browse uploaded files

### Backup
- Create backup
- Download backup
- Restore from backup

### Logging
- Categorized logs (info, warn, error, security, login, database)
- Log viewer
- Clear logs
- Delete log files
- Auto-rotate (7 days)

---

## Future Features

### Phase 4
- API REST
- Activity Log / Audit Trail
- Multi-language support (i18n)

### Phase 5
- WebSocket / Real-time
- Email Service
- Password Reset

### Phase 6
- Two-Factor Authentication
- User Registration
- Role Management UI
- File Manager UI

---

## Tech Stack

| ส่วน | เทคโนโลยี | เวอร์ชัน |
|------|-----------|----------|
| Runtime | Node.js | >= 18.0.0 |
| Framework | Express | 4.19.2 |
| Database | SQLite (better-sqlite3) | 12.11.1 |
| Template | EJS | 3.1.10 |
| Auth | bcryptjs | 2.4.3 |
| Session | express-session | 1.18.0 |
| Security | helmet | 7.1.0 |
| Upload | multer | 1.4.5-lts.1 |
| Logging | morgan | 1.10.0 |
| Config | dotenv | 16.4.5 |

---

## Coding Standard

### การตั้งชื่อ

| ประเภท | รูปแบบ | ตัวอย่าง |
|--------|--------|---------|
| ตัวแปร, ฟังก์ชัน | camelCase | `getUserById`, `isActive` |
| ไฟล์ | kebab-case | `user-service.js` |
| ตาราง DB | snake_case (พหูพจน์) | `users`, `products` |
| คอลัมน์ DB | snake_case | `created_at`, `full_name` |
| Route URL | kebab-case | `/user-profile` |
| CSS class | kebab-case | `.btn-primary` |

### กฎการเขียน

- Mobile First CSS
- ใช้ CSS Custom Properties สำหรับ theme
- ห้าม inline event handler
- ใช้ `addEventListener` แทน
- Error handling ทุก async function
- ห้าม `console.log` — ใช้ `utils/logger.js`

---

## Database

### Tables

| ตาราง | คำอธิบาย |
|-------|----------|
| `users` | ข้อมูลผู้ใช้ |
| `settings` | ค่าตั้งค่าระบบ |
| `_migrations` | ประวัติ migrations |
| `_seeds` | ประวัติ seeds |

### Indexes

- `idx_users_username` on `users(username)`
- `idx_users_email` on `users(email)`
- `idx_settings_key` on `settings(key)`

### Location

- Default: `./data/database.sqlite`
- Configurable via `DB_PATH` in `.env`

---

## Authentication

### วิธี

- Session-based authentication
- Password hashed with bcryptjs (cost factor 10)
- Session stored in memory (express-session)

### Middleware

- `requireAuth`: ตรวจว่าล็อกอินแล้ว
- `requireGuest`: ตรวจว่ายังไม่ล็อกอิน
- `requireRole(...)`: ตรวจว่ามี role ที่กำหนด

### Default Admin

| รายการ | ค่า |
|--------|-----|
| Username | `admin` |
| Password | `admin123` |
| Role | `admin` |

---

## Theme

### Theme Options

- `light`: ธีมสว่าง
- `dark`: ธีมมืด
- `auto`: ตาม system preference

### Primary Colors

| สี | Hex | ชื่อ |
|----|-----|------|
| ฟ้า | #0ea5e9 | Sky |
| เขียว | #16a34a | Green |
| แดง | #dc2626 | Red |
| ส้ม | #ea580c | Orange |
| ม่วง | #7c3aed | Violet |

### Storage

เก็บใน SQLite table `settings`:
- `theme`: light/dark/auto
- `primary_color`: hex color

---

## Permission

### Roles

| Role | Permissions |
|------|-------------|
| `admin` | ทุก permission (19 keys) |
| `user` | dashboard.view, settings.view, settings.update |

### Permission Keys

- `dashboard.view`
- `users.view`, `users.create`, `users.edit`, `users.delete`, `users.toggle`, `users.change_password`
- `settings.view`, `settings.update`
- `backup.view`, `backup.download`, `backup.restore`
- `data.view`, `data.export`, `data.import`
- `upload.view`, `upload.file`
- `logs.view`, `logs.clear`, `logs.delete`

---

## Deployment

### วิธี Deploy

1. Push โค้ดขึ้น GitHub
2. สร้าง Application ใน Coolify
3. ใช้ Nixpacks เป็น Build Pack
4. ตั้ง Port เป็น 3000
5. ตั้ง Environment Variables ตาม `.env.example`
6. ตั้ง Persistent Storage ที่ `/app/data`

### Environment Variables

```bash
NODE_ENV=production
PORT=3000
DB_PATH=/app/data/database.sqlite
SESSION_SECRET=<random-secret>
ADMIN_PASSWORD=<secure-password>
```

---

## AI Instructions

ก่อนเขียนโค้ดทุกครั้ง AI ต้อง:

1. อ่าน AI_START_HERE.md
2. อ่าน PROJECT.md
3. วิเคราะห์ Architecture
4. ห้าม Rewrite Project
5. ห้ามเปลี่ยน Folder Structure
6. ห้ามเปลี่ยน Tech Stack
7. Reuse Components
8. Reuse Helpers
9. อัปเดต Documentation ทุกครั้ง
10. สรุปไฟล์ที่เปลี่ยน
11. สรุปผลกระทบ
12. หากไม่แน่ใจ ให้ถามก่อน

---

## Last Updated

2026-07-09 17:00 (Asia/Bangkok, UTC+7)
