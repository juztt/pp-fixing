# CHANGELOG.md

## [3.0.0] - 2026-07-09 — Production Ready Framework

### Added

#### Component System (12 components)
- `views/components/button.ejs` — ปุ่ม (variant, size, icon, href, confirm)
- `views/components/card.ejs` — การ์ด (title, body, actions)
- `views/components/table.ejs` — ตาราง (columns, rows, render)
- `views/components/badge.ejs` — ป้ายสถานะ
- `views/components/alert.ejs` — กล่องแจ้งเตือน (variant, title, message, errors)
- `views/components/breadcrumb.ejs` — เส้นทางนำทาง
- `views/components/pagination.ejs` — แบ่งหน้า
- `views/components/empty-state.ejs` — สถานะว่างเปล่า
- `views/components/loading.ejs` — ตัวบ่งชี้กำลังโหลด
- `views/components/modal.ejs` — Modal
- `views/components/confirm-dialog.ejs` — กล่องยืนยัน
- `views/components/toast.ejs` — Toast notification

#### Theme Engine
- รองรับ **light** / **dark** / **auto** (ตาม system preference)
- **5 Primary Colors** (ฟ้า, เขียว, แดง, ส้ม, ม่วง)
- เก็บใน SQLite table `settings` — แก้ได้จากหน้า `/settings`
- โหลดทุก request ผ่าน middleware
- `config/theme.js` — `resolve()`, `toBodyAttrs()`, `loadFromSettings()`, `PRIMARY_COLORS`
- Client-side: `initAutoTheme()` ใน `public/js/main.js` ตาม `prefers-color-scheme`

#### Menu System
- `config/menu.js` — กำหนด menu ที่เดียว ใช้ได้ทุกหน้า
- แต่ละ menu item มี: `id`, `title`, `icon`, `route`, `permission`, `children`, `divider`
- Auto filter ตาม permission ของ role
- Auto mark active state ตาม current path
- Auto merge menu จาก modules/

#### Permission System
- `config/permissions.js` — hard-code permissions (ง่าย, เร็ว, maintainable)
- 19 permission keys: `users.*`, `settings.*`, `backup.*`, `data.*`, `upload.*`, `logs.*`, `dashboard.view`
- `requirePermission(perm)` middleware — เช็ค auth + permission
- `hasPermission(user, perm)` helper — ใช้ใน controller/view
- แยก role-based: `admin` (ทุก permission), `user` (เฉพาะ dashboard + settings)

#### Module Loader
- `core/moduleLoader.js` — auto-scan โฟลเดอร์ `modules/`
- โครงสร้าง module: `module.json` + `routes.js` + `views/` + `public/`
- mount routes, public, views อัตโนมัติ
- เมนูจาก module ถูก merge เข้า sidebar อัตโนมัติ
- รองรับ `enabled: false` ใน `module.json`

#### Helper System
- `helpers/format.js` — `formatDate`, `formatNumber`, `currency`, `formatBytes`, `formatPercent`
- `helpers/string.js` — `uuid`, `slug`, `sanitize`, `escapeHtml`, `truncate`, `capitalize`, `normalize`
- `helpers/flash.js` — `setFlash`, `consumeFlash`, `flashViaRedirect`
- เรียกใช้: `const { helpers } = require('../helpers');`

#### Standard Response
- `utils/response.js` — เพิ่ม method:
  - `success(res, data, message, status)` — 200
  - `error(res, message, status, errors)` — 400
  - `validation(res, errors, message)` — 422
  - `notFound(res, message)` — 404
  - `forbidden(res, message)` — 403
  - `unauthorized(res, message)` — 401
  - `redirectBack(req, res, fallback)`
  - `renderError(res, status, message, description)`

#### Validation
- `utils/validation.js` — rule-based validate
- Rules: `required`, `optional`, `email`, `username`, `password`, `phone`, `number`, `url`, `color`, `thai`, `min`, `max`, `match`, `oneOf`
- ใช้:
  ```js
  const { valid, errors } = validation.validate(data, {
    username: ['required', 'username'],
    email: ['required', 'email'],
    age: ['required', { type: 'number', min: 18, max: 99 }],
  });
  ```

#### Logger แยกหมวด
- `utils/logger.js` — 6 categories: `info`, `warn`, `error`, `security`, `login`, `database`
- Log file แยกตาม category: `info-YYYY-MM-DD.log`, `error-YYYY-MM-DD.log`, `login-YYYY-MM-DD.log`, `security-YYYY-MM-DD.log`, `database-YYYY-MM-DD.log`, `app-YYYY-MM-DD.log` (รวม)
- Rotate อัตโนมัติ — เก็บ 7 วัน (LOG_MAX_DAYS)
- ใช้: `logger.info(...)`, `logger.login(...)`, `logger.security(...)`, `logger.database(...)`

#### Routes แยกเป็นไฟล์
- `routes/users.js`, `routes/backup.js`, `routes/data.js`, `routes/upload.js`, `routes/logs.js`
- `routes/index.js` เป็น main route — ใช้ sub-routes
- ทุก route ใช้ `requireAuth` + `requirePermission(perm)`

#### Settings Page ปรับปรุง
- เปลี่ยนจาก `<input type="color">` เป็น **color palette** (5 สี)
- เปลี่ยนจาก `<select>` เป็น **theme picker** (มี preview light/dark/auto)
- Live preview primary color ผ่าน JS

#### JavaScript
- `public/js/main.js` — เพิ่ม:
  - `initModal()` — เปิด/ปิด modal ผ่าน `data-modal` / `data-modal-close`
  - `initConfirm()` — form `data-confirm` interceptor
  - `initToastContainer()` + `window.PPToast.show(...)` — toast API
  - `initAutoTheme()` — ตาม system preference

#### CSS
- เพิ่ม ~400 บรรทัด สำหรับ component ใหม่ + theme variants

### Changed
- `app.js` — เพิ่ม `moduleLoader.mount(app)`, ปิด view cache ใน development
- `views/partials/header.ejs` — ใช้ theme engine (body attrs: data-theme + style)
- `views/partials/sidebar.ejs` — ใช้ menu จาก config/menu.js (รวม module menus)
- `controllers/settingController.js` — รับ auto theme + validate primary
- `middleware/auth.js` — ใช้ menu.js + theme.js
- `services/authService.js` — ใช้ `logger.login` + `logger.security`
- `database/migrate.js` — ใช้ `logger.database`
- `database/seeds/002_default_settings.js` — เพิ่ม 'auto' theme option

### Security
- ทุก protected route ตอนนี้ใช้ `requirePermission` แทน `requireRole` — granular control
- Login failures log ลง `login-*.log` + `security-*.log` — ตรวจสอบ brute-force ได้

### Backward Compatibility
- `requireRole` ยังคงไว้ — ใช้ได้กับโค้ดเก่า
- `response.success/error/redirectBack/renderError` — signature เดิม
- `validation.validateLogin()` — signature เดิม
- `Setting.get/set/getAll/setMany/getAllAsObject` — signature เดิม

---

## [2.0.0] - 2026-07-09 — User CRUD, Dark Theme, Backup, Import/Export, Upload, Logger UI

### Added
- User CRUD (create/read/update/delete + change password + toggle active)
- Dark theme (CSS variables + `data-theme="dark"`)
- Backup/Restore SQLite
- Import/Export JSON/CSV
- File upload (image + file, multer)
- Logger UI (ดู/ลบ/กรอง/clear)
- Sidebar menu (dynamic, role-based)

### Changed
- Settings table: เพิ่ม `theme` (light/dark)
- Routes แยกตาม resource

---

## [1.0.0] - 2026-07-09 — Foundation

### Added
- MVC architecture
- SQLite (better-sqlite3) + migrations + seeds
- Auth system (login/logout/session)
- Middleware: `requireAuth`, `requireGuest`, `requireRole`, `attachUser`, `errorHandler`
- EJS layout (sidebar + topbar + breadcrumb + footer)
- Mobile First CSS
- Logger (info/warn/error)
- Validation (isEmail, isUsername, isPassword)
- Response helper (success/error/redirectBack/renderError)
