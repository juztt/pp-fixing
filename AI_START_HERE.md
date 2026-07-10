# AI_START_HERE.md

> ไฟล์นี้สำหรับ AI ทุกตัวที่ช่วยพัฒนา PP Framework
> ต้องอ่านไฟล์นี้ก่อนเริ่มงานทุกครั้ง

---

## วิธีเริ่มงาน

1. อ่านไฟล์นี้ (AI_START_HERE.md)
2. อ่าน PROJECT.md เพื่อเข้าใจภาพรวมโปรเจกต์
3. อ่าน ARCHITECTURE.md เพื่อเข้าใจโครงสร้าง
4. วิเคราะห์ source code ที่เกี่ยวข้องก่อนแก้ไข
5. ปฏิบัติตามกฎในไฟล์นี้อย่างเคร่งครัด

---

## Workflow

### ก่อนเขียนโค้ดทุกครั้ง

1. อ่าน `AI_START_HERE.md` (ไฟล์นี้)
2. อ่าน `PROJECT.md` เพื่อเข้าใจภาพรวม
3. อ่าน `ARCHITECTURE.md` เพื่อเข้าใจโครงสร้าง
4. อ่านไฟล์ที่จะแก้ไขทั้งหมดก่อน
5. ห้าม Rewrite Project
6. ห้ามเปลี่ยน Folder Structure
7. ห้ามเปลี่ยน Tech Stack
8. Reuse Components ที่มีอยู่
9. Reuse Helpers ที่มีอยู่
10. อัปเดต Documentation ทุกครั้งที่มีการเปลี่ยนแปลง

### หลังเขียนโค้ด

1. สรุปไฟล์ที่เปลี่ยน
2. สรุปผลกระทบ (impact)
3. อัปเดต Documentation ที่เกี่ยวข้อง
4. ทดสอบว่ารันได้ (ถ้าเป็นไปได้)

---

## กฎของโปรเจกต์

### ห้ามทำ

- ❌ ห้ามใช้ React, Next.js, Vue, Angular, Svelte, Solid
- ❌ ห้ามใช้ Bootstrap, Tailwind, Bulma, Foundation, Materialize
- ❌ ห้ามใช้ jQuery, Lodash (ถ้าหลีกเลี่ยงได้)
- ❌ ห้ามใช้ TypeScript
- ❌ ห้ามใช้ Webpack, Vite, Parcel
- ❌ ห้ามใช้ MySQL, PostgreSQL, MongoDB (ใช้แต่ SQLite)
- ❌ ห้ามใช้ ORM หนักๆ (Sequelize, Prisma)
- ❌ ห้าม commit `node_modules/`, `.env`, `data/*.sqlite`
- ❌ ห้าม hardcode ค่า secret ในโค้ด
- ❌ ห้ามใช้ `eval()`, `new Function()` กับ user input
- ❌ ห้ามเก็บ password แบบ plain text
- ❌ ห้ามเปิด CORS กว้างเกินไปใน production
- ❌ ห้าม `console.log` ค่าที่เป็นความลับ
- ❌ ห้ามแก้ไขไฟล์ migration ที่รันไปแล้ว
- ❌ ห้ามลบโค้ดที่ทำงานได้ดีอยู่แล้ว

### ต้องทำ

- ✅ ใช้ HTML5, CSS3, Vanilla JavaScript (ES6+)
- ✅ ใช้ Node.js (>=18), Express, SQLite (better-sqlite3)
- ✅ ใช้ EJS เป็น template engine
- ✅ ใช้ `bcryptjs`, `express-session`, `helmet`, `multer`
- ✅ เขียน CSS เริ่มจากมือถือก่อน (Mobile First)
- ✅ ใช้ CSS Custom Properties สำหรับ theme
- ✅ ใช้ Flexbox / Grid เป็นหลัก
- ✅ ใช้ `addEventListener` แทน inline event handler
- ✅ ทุก protected route ต้องผ่าน `requireAuth` middleware
- ✅ Password ต้อง hash ด้วย `bcryptjs` เสมอ
- ✅ SQL Query ห้ามต่อ string โดยตรง — ใช้ parameter `?`
- ✅ Session ตั้ง `httpOnly`, `secure` (production), `sameSite: 'lax'`
- ✅ Helmet เปิดอยู่เสมอ
- ✅ ห้าม `console.log` ใน production — ใช้ `utils/logger.js`
- ✅ ทุก async function ใน controller ใช้ `try/catch`

### ภาษาที่ใช้

- **UI ทั้งหมด**: ภาษาไทย
- **คอมเมนต์ในโค้ด**: ภาษาไทย
- **ข้อความ error/log**: ภาษาไทย หรือ อังกฤษ (technical term)
- **เอกสาร**: ภาษาไทย
- **ชื่อฟิลด์ในฐานข้อมูล**: อังกฤษ snake_case
- **ชื่อ route/URL**: อังกฤษ kebab-case
- **ชื่อตัวแปร/ฟังก์ชัน**: อังกฤษ camelCase

---

## วิธีเพิ่ม Feature

### ขั้นตอน

1. **อ่านไฟล์ที่เกี่ยวข้อง** — ดูโค้ดที่มีอยู่ก่อน
2. **สร้างไฟล์ใหม่** — อย่าแก้ไขไฟล์ที่ทำงานได้ดีแล้ว
3. **เพิ่ม route ใน routes/**
4. **เพิ่ม controller ใน controllers/**
5. **เพิ่ม service ใน services/** (ถ้าต้องการ)
6. **เพิ่ม model ใน models/** (ถ้าต้องการ)
7. **สร้าง view ใน views/**
8. **เพิ่ม migration ถ้าต้องการตารางใหม่**
9. **อัปเดต menu ใน config/menu.js**
10. **อัปเดต permissions ใน config/permissions.js**
11. **ทดสอบว่ารันได้**
12. **อัปเดต Documentation**

### หลักการ "Extend Only"

- ถ้ามีไฟล์/ฟังก์ชัน/ตารางที่ **ทำงานได้ดีอยู่แล้ว** → ห้ามลบ ห้ามแก้
- ต้องการเพิ่มความสามารถ → **สร้างใหม่** (ไฟล์ใหม่, ตารางใหม่, route ใหม่)
- ถ้าจำเป็นต้องแก้ไขจริงๆ → ถามผู้ใช้ก่อน

---

## วิธีอัปเดต Documentation

Documentation ต้องสะท้อนสถานะจริงของ source code เสมอ

### เมื่อไหร่ต้องอัปเดต

- เมื่อเพิ่ม feature ใหม่
- เมื่อแก้ไข route
- เมื่อเพิ่มตารางใหม่
- เมื่อเปลี่ยน permission
- เมื่อเพิ่ม component ใหม่
- เมื่อเปลี่ยน config

### ไฟล์ Documentation ที่ต้องอัปเดต

- `README.md` — ภาพรวม
- `PROJECT.md` — รายละเอียดโปรเจกต์
- `API.md` — API routes
- `ROUTES.md` — Routes ทั้งหมด
- `DATABASE.md` — Database schema
- `COMPONENTS.md` — Components
- `MODULES.md` — Modules
- `CHANGELOG.md` — ประวัติการเปลี่ยนแปลง

---

## วิธีสรุปงาน

เมื่อทำงานเสร็จ ให้สรุป:

1. **ไฟล์ที่สร้าง/แก้ไข** — รายชื่อไฟล์ที่เปลี่ยน
2. **Feature ที่เพิ่ม** — อะไรบ้าง
3. **ผลกระทบ** — มีผลอะไรต่อระบบ
4. **วิธีทดสอบ** — รันยังไง
5. **ข้อจำกัด** — มีอะไรที่ยังทำไม่ได้

---

## ข้อมูลโปรเจกต์

- **Current Version**: 3.0.0
- **Tech Stack**: Node.js, Express, SQLite, EJS, Vanilla JS/CSS
- **Database**: better-sqlite3
- **Framework Features**: Component System, Theme Engine, Permission System, Module Loader
- **การติดตั้ง**: `npm install` แล้ว `npm start`

---

## ถามก่อน ถ้าไม่แน่ใจ

ถ้า AI ไม่แน่ใจว่า:
- ไฟล์นี้ควรอยู่โฟลเดอร์ไหน
- ใช้วิธีไหนดี
- กฎข้อไหนต้องยกเว้น

→ **หยุดและถามผู้ใช้ก่อน** — ดีกว่าถาม 1 ครั้ง ดีกว่าแก้ทีหลัง 10 ครั้ง

---

**จำไว้ว่า**: PP Framework คือ "ฐาน" ที่ต้องใช้ไปอีก 10 ปี — สิ่งที่เขียนวันนี้จะอยู่ไปนาน อย่าเขียนแบบขอไปที
