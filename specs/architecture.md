# Architecture — PP Framework

## MVC (Model-View-Controller)

```
Request
  → routes/        (กำหนด URL + method)
    → middleware/  (auth, permission, validation)
      → controllers/ (รับ req, เรียก service, ส่ง res)
        → services/  (business logic)
          → models/  (query ฐานข้อมูล)
```

## Layer ต่างๆ

| Layer | โฟลเดอร์ | หน้าที่ |
|-------|----------|--------|
| Entry | `app.js` | โหลด config, เชื่อม DB, setup middleware, mount routes + modules, start server |
| Config | `config/` | ค่าคอนฟิกทั้งหมด (port, theme, menu, permission) |
| Core | `core/` | Module Loader (auto-scan) |
| Middleware | `middleware/` | auth, permission check, request log, error handler, upload (multer) |
| Route | `routes/` | URL → controller mapping |
| Controller | `controllers/` | รับ req/res, เรียก service, ส่ง view/json |
| Service | `services/` | business logic, validation logic |
| Model | `models/` | query ฐานข้อมูล (better-sqlite3 prepared statements) |
| View | `views/` | EJS templates (layouts/partials/components/pages/errors) |
| Helper | `helpers/` | format, string, flash helpers |
| Util | `utils/` | logger, response, validation ทั่วระบบ |
| Module | `modules/<name>/` | plugin (routes/views/public) |

## Module Structure

```
modules/
  repair/
    module.json      # { name, version, route, menu, ... }
    routes.js        # Express Router
    views/           # EJS views
    public/          # static files
```

## Request Flow Example

```
GET /users
  → routes/index.js
    → routes/users.js (mount /users)
      → middleware/auth.js: requireAuth (ตรวจ session)
        → middleware/permissions: requirePermission('users.view')
          → controllers/userController.js: index()
            → services/userService.js: listUsers(filters)
              → models/User.js: search()
                → database → SQLite
              ← rows
            ← users array
          ← renders views/users/index.ejs
            ← HTML response
```

## Database

- **Engine**: SQLite (better-sqlite3) — synchronous API
- **Migrations**: `database/migrations/*.js` (auto-run, tracked in `_migrations` table)
- **Seeds**: `database/seeds/*.js` (auto-run, tracked in `_seeds` table)
- **WAL mode** + foreign_keys=ON + busy_timeout=5s

## Session

- express-session + cookie `pp.sid`
- In-memory store (พอสำหรับ single instance)
- httpOnly, sameSite=lax, secure ใน production

## Static Files

- `public/` → `/css`, `/js`, `/img`, `/icons`
- `uploads/` → `/uploads` (multer output)
- `modules/<name>/public` → `/modules/<name>`

## Security

- Helmet (security headers, CSP off for now)
- bcryptjs password hashing
- Session secret from env
- Parameterized SQL queries (no string concat)
- Permission-based access control (not just role)
