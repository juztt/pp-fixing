# TECH_STACK.md — เทคโนโลยีที่ใช้

---

## Frontend

### HTML5

- Semantic HTML tags
- Accessible markup
- Thai language content

### CSS3

| คุณสมบัติ | รายละเอียด |
|-----------|------------|
| Custom Properties | ใช้สำหรับ theme (--color-primary, --bg-color, etc.) |
| Flexbox | Layout หลัก |
| CSS Grid | สำหรับ layout ที่ซับซ้อน |
| Media Queries | Responsive design |
| Dark Mode | ผ่าน data-theme attribute |

### Vanilla JavaScript (ES6+)

| คุณสมบัติ | ตัวอย่าง |
|-----------|---------|
| Arrow Functions | `const fn = () => {}` |
| Template Literals | `` `hello ${name}` `` |
| Destructuring | `const { a, b } = obj` |
| Async/Await | `await fetch()` |
| Modules | `import { x } from 'y'` |
| Classes | `class MyClass {}` |

### No Frontend Framework

- ❌ ไม่ใช้ React
- ❌ ไม่ใช้ Vue
- ❌ ไม่ใช้ Angular
- ❌ ไม่ใช้ Svelte
- ❌ ไม่ใช้ Bootstrap
- ❌ ไม่ใช้ Tailwind
- ❌ ไม่ใช้ jQuery

---

## Backend

### Node.js

| รายการ | ค่า |
|--------|-----|
| เวอร์ชันขั้นต่ำ | 18.0.0 |
| เวอร์ชันที่แนะนำ | 20.x LTS |
| เวอร์ชันปัจจุบัน (ตรวจสอบ) | 24.16.0 |

### Express.js

| รายการ | ค่า |
|--------|-----|
| เวอร์ชัน | 4.19.2 |
| Template Engine | EJS |
| Static Files | `/public`, `/uploads` |
| JSON Limit | 1mb |
| URL Encoded | extended: true |

### Express Middleware

| Middleware | คำอธิบาย |
|------------|----------|
| express.json() | Parse JSON body |
| express.urlencoded() | Parse URL-encoded body |
| express.static() | Serve static files |
| express-session | Session management |
| helmet | Security headers |

---

## Database

### SQLite (better-sqlite3)

| รายการ | ค่า |
|--------|-----|
| เวอร์ชัน | 12.11.1 |
| API | Synchronous |
| Journal Mode | WAL |
| Foreign Keys | ON |
| Busy Timeout | 5000ms |

### Database Location

- Default: `./data/database.sqlite`
- Configurable via `DB_PATH` env var

### Database Tables

| ตาราง | คำอธิบาย |
|-------|----------|
| `users` | ข้อมูลผู้ใช้ |
| `settings` | ค่าตั้งค่าระบบ |
| `_migrations` | ประวัติ migrations |
| `_seeds` | ประวัติ seeds |

---

## Libraries

### Dependencies

| Package | เวอร์ชัน | คำอธิบาย |
|--------|----------|----------|
| `better-sqlite3` | ^12.0.0 | SQLite driver |
| `bcryptjs` | ^2.4.3 | Password hashing |
| `dotenv` | ^16.4.5 | Environment variables |
| `ejs` | ^3.1.10 | Template engine |
| `express` | ^4.19.2 | Web framework |
| `express-session` | ^1.18.0 | Session management |
| `helmet` | ^7.1.0 | Security headers |
| `morgan` | ^1.10.0 | HTTP logging |
| `multer` | ^1.4.5-lts.1 | File upload |

### No Heavy ORM

- ❌ ไม่ใช้ Sequelize
- ❌ ไม่ใช้ Prisma
- ❌ ไม่ใช้ TypeORM

ใช้ raw queries ผ่าน better-sqlite3 API แทน

---

## Deployment

### Runtime

| รายการ | ค่า |
|--------|-----|
| Platform | Node.js |
| เวอร์ชันขั้นต่ำ | 18.0.0 |

### Build & Deploy

| รายการ | ค่า |
|--------|-----|
| Build Pack | Nixpacks |
| Platform | Coolify |
| Port | 3000 |
| Persistent Storage | /app/data |

### Environment Variables

```bash
NODE_ENV=production
PORT=3000
DB_PATH=/app/data/database.sqlite
SESSION_SECRET=<random-32-chars>
SESSION_MAX_AGE=86400000
LOG_LEVEL=info
LOG_MAX_DAYS=7
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<secure-password>
ADMIN_EMAIL=admin@example.com
ADMIN_FULLNAME=ผู้ดูแลระบบ
```

---

## Versions

### Package Versions

| Package | Version | Status |
|---------|---------|--------|
| Node.js | >=18.0.0 | Required |
| Express | 4.19.2 | Stable |
| better-sqlite3 | 12.11.1 | Stable |
| bcryptjs | 2.4.3 | Stable |
| express-session | 1.18.0 | Stable |
| helmet | 7.1.0 | Stable |
| multer | 1.4.5-lts.1 | Stable |
| ejs | 3.1.10 | Stable |
| dotenv | 16.4.5 | Stable |
| morgan | 1.10.0 | Stable |

### Framework Version

| รายการ | ค่า |
|--------|-----|
| PP Framework | 3.0.0 |
| Phase | 3 (Production Ready) |
| วันที่ปล่อย | 2026-07-09 |

---

## Dev Tools

### Development

| รายการ | ค่า |
|--------|-----|
| Node.js | >=18.0.0 |
| npm | Latest |
| Auto-reload | `npm run dev` (node --watch) |

### Testing

| รายการ | ค่า |
|--------|-----|
| Smoke Test | `smoke-test.js` |
| Routes ที่ทดสอบ | 12 routes |
| HTTP Status ที่คาดหวัง | 200, 302, 401, 403 |

### No Testing Framework

- ❌ ไม่ใช้ Jest
- ❌ ไม่ใช้ Mocha
- ❌ ไม่ใช้ Supertest

ใช้ smoke-test.js script แทน

---

## File Structure

### CSS Files

| ไฟล์ | คำอธิบาย |
|------|----------|
| `public/css/main.css` | CSS หลัก (~1200 lines) |

### JavaScript Files

| ไฟล์ | คำอธิบาย |
|------|----------|
| `public/js/main.js` | JavaScript หลัก (modal, toast, confirm, auto-theme) |

### No Bundler

- ❌ ไม่ใช้ Webpack
- ❌ ไม่ใช้ Vite
- ❌ ไม่ใช้ Parcel

ใช้ static files ตรงๆ โดยไม่ bundle
