# ARCHITECTURE.md — โครงสร้างและการทำงานของระบบ

---

## MVC Pattern

PP Framework ใช้ MVC Pattern (Model-View-Controller) เป็นโครงสร้างหลัก

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Request │ ──► │   Routes     │ ──► │ Controllers │ ──► │  Services  │
└─────────┘     └──────────────┘     └─────────────┘     └────────────┘
                                                              │
                                                              ▼
                                                           ┌─────────┐
                                                           │ Models  │
                                                           └─────────┘
                                                              │
                                                              ▼
                                                           ┌──────────┐
                                                           │ Database │
                                                           └──────────┘
```

### Request Flow

```
1. Request เข้ามา
   ↓
2. middleware/requestLogger.js — log request
   ↓
3. middleware/auth.js (attachUser) — แนบ user info + theme + menu
   ↓
4. helmet middleware — security headers
   ↓
5. Routes (routes/*.js) — จับ URL
   ↓
6. Middleware (requireAuth, requirePermission) — ตรวจสอบสิทธิ์
   ↓
7. Controller (controllers/*.js) — รับ request
   ↓
8. Service (services/*.js) — business logic
   ↓
9. Model (models/*.js) — query database
   ↓
10. Response กลับไป
```

---

## Flow

### App Startup Flow

```
app.js
  ├── config/index.js (load env vars)
  ├── database/index.js (connect SQLite)
  ├── database/migrate.js (run migrations)
  ├── database/seed.js (run seeds)
  ├── Express app setup
  │   ├── middleware (json, static, session)
  │   ├── attachUser middleware
  │   ├── helmet
  │   ├── routes (routes/index.js)
  │   └── moduleLoader.mount()
  ├── /health endpoint
  ├── Error handlers (notFoundHandler, errorHandler)
  └── server.listen(port)
```

### Module Loader Flow

```
core/moduleLoader.js
  ├── listModules() — scan modules/ directory
  ├── loadModule(name) — read module.json
  └── mount(app) — เพิ่มเข้า Express
        ├── Routes → app.use(route, router)
        ├── Public → app.use(/modules/name, static)
        └── Views → app.set('views', [...])
```

---

## Layer

### 1. Routes Layer (`routes/`)

หน้าที่: กำหนด URL pattern และ map ไปยัง controller

กฎ:
- ห้ามมี logic ยาว
- ห้าม query database
- ใช้ sub-router สำหรับ route ที่เยอะ

```js
// ตัวอย่าง
router.get('/users', requireAuth, requirePermission(PERMISSIONS.USERS_VIEW), userController.index);
```

### 2. Middleware Layer (`middleware/`)

หน้าที่: ตัวกลางจัดการ request ก่อนถึง controller

Middleware ที่มี:
- `auth.js`: requireAuth, requireGuest, requireRole, attachUser
- `errorHandler.js`: notFoundHandler, errorHandler
- `requestLogger.js`: log HTTP requests
- `upload.js`: multer configuration

### 3. Controller Layer (`controllers/`)

หน้าที่: รับ request, เรียก service, ส่ง response

กฎ:
- ห้ามมี SQL query
- ห้ามมี business logic
- ใช้ try/catch สำหรับ async functions
- ส่ง error ไป errorHandler ถ้าเกิดปัญหา

```js
exports.index = (req, res, next) => {
  try {
    const users = userService.listUsers();
    return res.render('users/index', { users });
  } catch (err) {
    return next(err);
  }
};
```

### 4. Service Layer (`services/`)

หน้าที่: Business logic

กฎ:
- ห้ามเรียก req/res โดยตรง
- ห้ามมี HTTP response
- ใช้ logger สำหรับ logging

```js
// ตัวอย่าง
async function createUser(data) {
  const errors = validateUser(data);
  if (errors.length > 0) return { success: false, errors };
  // business logic
  return { success: true, user };
}
```

### 5. Model Layer (`models/`)

หน้าที่: Query database เท่านั้น

กฎ:
- ห้ามมี business logic
- ใช้ better-sqlite3 API
- ใช้ parameterized queries (ไม่ต่อ string)

```js
// ตัวอย่าง
function findById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}
```

### 6. View Layer (`views/`)

หน้าที่: แสดงผล HTML

กฎ:
- ใช้ EJS template
- ใช้ Component system สำหรับ UI ที่ซ้ำ
- ห้ามใช้ `require()` ใน view
- ใช้ HTML `<!-- -->` comments แทน `<%#`

---

## Routing

### Main Router (`routes/index.js`)

```js
// Authentication
GET  /login
POST /login
GET  /logout
POST /logout

// Protected routes
GET  /
GET  /dashboard
GET  /settings
POST /settings

// Sub-routers
/users/*   → routes/users.js
/backup/* → routes/backup.js
/data/*   → routes/data.js
/upload/* → routes/upload.js
/logs/*   → routes/logs.js
```

### Sub-routers

| Route File | Prefix | Description |
|------------|--------|-------------|
| `routes/users.js` | /users | CRUD users |
| `routes/backup.js` | /backup | Backup/Restore |
| `routes/data.js` | /data | Import/Export |
| `routes/upload.js` | /upload | File upload |
| `routes/logs.js` | /logs | Log viewer |

---

## Service

### Service Files

| Service | คำอธิบาย |
|---------|----------|
| `authService.js` | Authentication, session, password hash |
| `userService.js` | User CRUD, validation |
| `settingService.js` | Settings management |
| `backupService.js` | Backup/Restore logic |
| `dataService.js` | Import/Export logic |
| `logService.js` | Log file operations |

### Service Structure

```js
module.exports = {
  // Public functions
  functionName1,
  functionName2,
};
```

---

## Model

### Model Files

| Model | Table | คำอธิบาย |
|-------|-------|----------|
| `User.js` | `users` | User queries |
| `Setting.js` | `settings` | Settings queries |

### Model Structure

```js
function findById(id) { ... }
function findByUsername(username) { ... }
function create(data) { ... }
function update(id, data) { ... }
function deleteById(id) { ... }

module.exports = {
  findById,
  findByUsername,
  create,
  update,
  deleteById,
};
```

---

## View

### View Structure

```
views/
├── layouts/
│   └── main.ejs          # Layout หลัก
├── partials/
│   ├── header.ejs        # <head> section
│   ├── sidebar.ejs        # Sidebar menu
│   ├── topbar.ejs        # Top bar
│   ├── footer.ejs         # Footer
│   ├── breadcrumb.ejs     # Breadcrumb
│   └── flash.ejs          # Flash messages
├── components/            # 12 reusable components
├── auth/
│   └── login.ejs
├── dashboard/
│   └── index.ejs
├── errors/
│   ├── 403.ejs
│   ├── 404.ejs
│   └── 500.ejs
├── settings/
│   └── index.ejs
├── users/
│   ├── form.ejs
│   ├── index.ejs
│   └── password.ejs
├── backup/
│   └── index.ejs
├── data/
│   └── index.ejs
├── upload/
│   └── index.ejs
└── log/
    └── index.ejs
```

### Component System

12 components ใน `views/components/`:

| Component | คำอธิบาย |
|-----------|----------|
| `button` | ปุ่ม (variant, size, icon, href) |
| `card` | การ์ด (title, body, actions) |
| `table` | ตาราง (columns, rows, render) |
| `badge` | ป้ายสถานะ |
| `alert` | กล่องแจ้งเตือน |
| `breadcrumb` | เส้นทางนำทาง |
| `pagination` | แบ่งหน้า |
| `empty-state` | สถานะว่างเปล่า |
| `loading` | ตัวบ่งชี้กำลังโหลด |
| `modal` | Modal dialog |
| `confirm-dialog` | กล่องยืนยัน |
| `toast` | Toast notification |

### Using Components

```ejs
<%- include('../components/button', { variant: 'primary', label: 'บันทึก' }) %>
<%- include('../components/table', { columns: [...], rows: users }) %>
<%- include('../components/alert', { variant: 'success', message: 'สำเร็จ' }) %>
```

---

## Controller

### Controller Files

| Controller | คำอธิบาย |
|------------|----------|
| `authController.js` | Login, Logout |
| `dashboardController.js` | Dashboard |
| `settingController.js` | Settings |
| `userController.js` | User CRUD |
| `backupController.js` | Backup/Restore |
| `dataController.js` | Import/Export |
| `uploadController.js` | File upload |
| `logController.js` | Log viewer |
| `homeController.js` | Home page |

### Controller Pattern

```js
// GET handler
exports.index = (req, res, next) => {
  try {
    const data = service.method();
    return res.render('view', { data });
  } catch (err) {
    return next(err);
  }
};

// POST handler
exports.create = async (req, res, next) => {
  try {
    const { field } = req.body;
    const result = await service.create({ field });
    if (result.error) {
      return res.status(400).render('form', { error: result.error });
    }
    return res.redirect('/success');
  } catch (err) {
    return next(err);
  }
};
```

---

## Dependency

### Dependency Graph

```
app.js
  ├── config/index.js
  ├── database/index.js
  │   └── better-sqlite3
  ├── database/migrate.js
  ├── database/seed.js
  ├── routes/index.js
  │   ├── controllers/*
  │   │   ├── services/*
  │   │   │   ├── models/*
  │   │   │   └── utils/*
  │   └── middleware/*
  ├── middleware/*
  └── core/moduleLoader.js

controllers/*
  ├── services/*
  ├── models/*
  └── utils/*

services/*
  ├── models/*
  └── utils/logger.js
```

### Circular Dependency Prevention

- `config/theme.js` — ไม่ import จาก models โดยตรง
- `config/menu.js` — import moduleLoader แบบ lazy
- `middleware/auth.js` — import theme, menu แบบ lazy
- `utils/logger.js` — คำนวณ path เอง ไม่ import config

### Key Dependencies

| Package | ที่ใช้ |
|---------|--------|
| `better-sqlite3` | database/index.js, models/* |
| `bcryptjs` | services/authService.js, services/userService.js |
| `express-session` | app.js |
| `helmet` | app.js |
| `multer` | middleware/upload.js |
| `ejs` | app.js (view engine) |
| `dotenv` | config/index.js |

---

## Error Handling

### Error Flow

```
1. Error เกิดใน Controller/Service
   ↓
2. next(err) ส่งไป errorHandler
   ↓
3. logger.error() บันทึกลง log
   ↓
4. ตรวจ status code
   ↓
5. ถ้า /api/* → JSON response
   ถ้า HTML → render error page
```

### Error Pages

| Status | Page | คำอธิบาย |
|--------|------|----------|
| 403 | `views/errors/403.ejs` | ไม่มีสิทธิ์เข้าถึง |
| 404 | `views/errors/404.ejs` | ไม่พบหน้าที่ต้องการ |
| 500 | `views/errors/500.ejs` | เกิดข้อผิดพลาดภายใน |

---

## Configuration Flow

```
.env file
    ↓
config/index.js (load dotenv)
    ↓
app.js (use config)
    ├── port
    ├── dbPath
    ├── sessionSecret
    ├── admin credentials
    └── paths
```
