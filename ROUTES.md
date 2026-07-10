# ROUTES.md — Routes ทั้งหมด

---

## Routes Overview

| # | Route | Method | Auth | Permission | Controller |
|---|-------|--------|------|------------|------------|
| 1 | `/` | GET | — | — | homeController |
| 2 | `/login` | GET | guest | — | authController |
| 3 | `/login` | POST | guest | — | authController |
| 4 | `/logout` | GET/POST | any | — | authController |
| 5 | `/dashboard` | GET | ✅ | dashboard.view | dashboardController |
| 6 | `/settings` | GET | ✅ | settings.view | settingController |
| 7 | `/settings` | POST | ✅ | settings.update | settingController |
| 8 | `/users` | GET | ✅ | users.view | userController |
| 9 | `/users/new` | GET | ✅ | users.create | userController |
| 10 | `/users` | POST | ✅ | users.create | userController |
| 11 | `/users/:id/edit` | GET | ✅ | users.edit | userController |
| 12 | `/users/:id` | POST | ✅ | users.edit | userController |
| 13 | `/users/:id/delete` | POST | ✅ | users.delete | userController |
| 14 | `/users/:id/toggle` | POST | ✅ | users.toggle | userController |
| 15 | `/users/:id/password` | GET | ✅ | users.change_password | userController |
| 16 | `/users/:id/password` | POST | ✅ | users.change_password | userController |
| 17 | `/data` | GET | ✅ | data.view | dataController |
| 18 | `/data/export/:table` | GET | ✅ | data.export | dataController |
| 19 | `/data/import/:table` | POST | ✅ | data.import | dataController |
| 20 | `/upload` | GET | ✅ | upload.view | uploadController |
| 21 | `/upload/image` | POST | ✅ | upload.file | uploadController |
| 22 | `/upload/file` | POST | ✅ | upload.file | uploadController |
| 23 | `/backup` | GET | ✅ | backup.view | backupController |
| 24 | `/backup/download` | GET | ✅ | backup.download | backupController |
| 25 | `/backup/restore` | POST | ✅ | backup.restore | backupController |
| 26 | `/logs` | GET | ✅ | logs.view | logController |
| 27 | `/logs/clear` | POST | ✅ | logs.clear | logController |
| 28 | `/logs/delete` | POST | ✅ | logs.delete | logController |
| 29 | `/health` | GET | — | — | inline |

**รวม: 29 routes**

---

## Public Routes

### GET /

หน้าแรก

| รายการ | ค่า |
|--------|-----|
| Method | GET |
| Auth | — |
| Permission | — |
| Route File | `routes/index.js` |
| Controller | `homeController.index` |
| View | — (redirect to /dashboard or /login) |

---

### GET /login

หน้าเข้าสู่ระบบ

| รายการ | ค่า |
|--------|-----|
| Method | GET |
| Auth | Guest only |
| Permission | — |
| Route File | `routes/index.js` |
| Controller | `authController.showLogin` |
| View | `auth/login.ejs` |

---

### POST /login

รับข้อมูลเข้าสู่ระบบ

| รายการ | ค่า |
|--------|-----|
| Method | POST |
| Auth | Guest only |
| Permission | — |
| Route File | `routes/index.js` |
| Controller | `authController.login` |

**Request Body:**
```js
{ username: string, password: string }
```

---

### GET /logout
### POST /logout

ออกจากระบบ

| รายการ | ค่า |
|--------|-----|
| Method | GET, POST |
| Auth | Any (logged in) |
| Permission | — |
| Route File | `routes/index.js` |
| Controller | `authController.logout` |

---

### GET /health

ตรวจสอบสถานะเซิร์ฟเวอร์

| รายการ | ค่า |
|--------|-----|
| Method | GET |
| Auth | — (public) |
| Permission | — |
| Route File | `app.js` (inline) |

**Response:**
```json
{
  "success": true,
  "message": "PP Framework ทำงานปกติ",
  "timestamp": "...",
  "uptime": 1234.56,
  "env": "development"
}
```

---

## Protected Routes

### Dashboard

| Route | Method | Auth | Permission | Controller |
|-------|--------|------|------------|------------|
| `/dashboard` | GET | ✅ | dashboard.view | dashboardController.index |

**Route File:** `routes/index.js`

---

### Settings

| Route | Method | Auth | Permission | Controller |
|-------|--------|------|------------|------------|
| `/settings` | GET | ✅ | settings.view | settingController.index |
| `/settings` | POST | ✅ | settings.update | settingController.update |

**Route File:** `routes/index.js`

---

### Users (CRUD)

| Route | Method | Auth | Permission | Controller |
|-------|--------|------|------------|------------|
| `/users` | GET | ✅ | users.view | userController.index |
| `/users/new` | GET | ✅ | users.create | userController.showCreate |
| `/users` | POST | ✅ | users.create | userController.create |
| `/users/:id/edit` | GET | ✅ | users.edit | userController.showEdit |
| `/users/:id` | POST | ✅ | users.edit | userController.update |
| `/users/:id/delete` | POST | ✅ | users.delete | userController.delete |
| `/users/:id/toggle` | POST | ✅ | users.toggle | userController.toggle |
| `/users/:id/password` | GET | ✅ | users.change_password | userController.showChangePassword |
| `/users/:id/password` | POST | ✅ | users.change_password | userController.changePassword |

**Route File:** `routes/users.js`

---

### Data (Import/Export)

| Route | Method | Auth | Permission | Controller |
|-------|--------|------|------------|------------|
| `/data` | GET | ✅ | data.view | dataController.index |
| `/data/export/:table` | GET | ✅ | data.export | dataController.exportData |
| `/data/import/:table` | POST | ✅ | data.import | dataController.importData |

**Route File:** `routes/data.js`

**Query Parameters (export):**
- `format`: `json` (default) หรือ `csv`

---

### Upload

| Route | Method | Auth | Permission | Controller |
|-------|--------|------|------------|------------|
| `/upload` | GET | ✅ | upload.view | uploadController.index |
| `/upload/image` | POST | ✅ | upload.file | uploadController.uploadImage |
| `/upload/file` | POST | ✅ | upload.file | uploadController.uploadFile |

**Route File:** `routes/upload.js`

---

### Backup

| Route | Method | Auth | Permission | Controller |
|-------|--------|------|------------|------------|
| `/backup` | GET | ✅ | backup.view | backupController.index |
| `/backup/download` | GET | ✅ | backup.download | backupController.download |
| `/backup/restore` | POST | ✅ | backup.restore | backupController.restore |

**Route File:** `routes/backup.js`

---

### Logs

| Route | Method | Auth | Permission | Controller |
|-------|--------|------|------------|------------|
| `/logs` | GET | ✅ | logs.view | logController.index |
| `/logs/clear` | POST | ✅ | logs.clear | logController.clear |
| `/logs/delete` | POST | ✅ | logs.delete | logController.delete |

**Route File:** `routes/logs.js`

---

## Route Files Structure

```
routes/
├── index.js     # Main router — รวมทุก sub-routes
├── users.js     # User CRUD
├── backup.js    # Backup/Restore
├── data.js      # Import/Export
├── upload.js    # File Upload
└── logs.js     # Log Viewer
```

---

## Middleware Chain

ทุก protected route มี middleware chain ดังนี้:

```
Request
  → requestLogger (log request)
  → session middleware (parse session)
  → attachUser (attach user data + theme + menu)
  → helmet (security headers)
  → requireAuth (check authentication)
  → requirePermission (check permission)
  → Controller
```

---

## Sub-routers

### routes/users.js

```js
router.get('/', requireAuth, requirePermission(PERMISSIONS.USERS_VIEW), userController.index);
router.get('/new', requireAuth, requirePermission(PERMISSIONS.USERS_CREATE), userController.showCreate);
router.post('/', requireAuth, requirePermission(PERMISSIONS.USERS_CREATE), userController.create);
router.get('/:id/edit', requireAuth, requirePermission(PERMISSIONS.USERS_EDIT), userController.showEdit);
router.post('/:id', requireAuth, requirePermission(PERMISSIONS.USERS_EDIT), userController.update);
router.post('/:id/delete', requireAuth, requirePermission(PERMISSIONS.USERS_DELETE), userController.delete);
router.post('/:id/toggle', requireAuth, requirePermission(PERMISSIONS.USERS_TOGGLE), userController.toggle);
router.get('/:id/password', requireAuth, requirePermission(PERMISSIONS.USERS_CHANGE_PASSWORD), userController.showChangePassword);
router.post('/:id/password', requireAuth, requirePermission(PERMISSIONS.USERS_CHANGE_PASSWORD), userController.changePassword);
```

### routes/backup.js

```js
router.get('/', requireAuth, requirePermission(PERMISSIONS.BACKUP_VIEW), backupController.index);
router.get('/download', requireAuth, requirePermission(PERMISSIONS.BACKUP_DOWNLOAD), backupController.download);
router.post('/restore', requireAuth, requirePermission(PERMISSIONS.BACKUP_RESTORE), upload.single('database'), backupController.restore);
```

### routes/data.js

```js
router.get('/', requireAuth, requirePermission(PERMISSIONS.DATA_VIEW), dataController.index);
router.get('/export/:table', requireAuth, requirePermission(PERMISSIONS.DATA_EXPORT), dataController.exportData);
router.post('/import/:table', requireAuth, requirePermission(PERMISSIONS.DATA_IMPORT), upload.single('import'), dataController.importData);
```

### routes/upload.js

```js
router.get('/', requireAuth, requirePermission(PERMISSIONS.UPLOAD_VIEW), uploadController.index);
router.post('/image', requireAuth, requirePermission(PERMISSIONS.UPLOAD_FILE), upload.single('image'), uploadController.uploadImage);
router.post('/file', requireAuth, requirePermission(PERMISSIONS.UPLOAD_FILE), upload.single('file'), uploadController.uploadFile);
```

### routes/logs.js

```js
router.get('/', requireAuth, requirePermission(PERMISSIONS.LOGS_VIEW), logController.index);
router.post('/clear', requireAuth, requirePermission(PERMISSIONS.LOGS_CLEAR), logController.clear);
router.post('/delete', requireAuth, requirePermission(PERMISSIONS.LOGS_DELETE), upload.none(), logController.delete);
```
