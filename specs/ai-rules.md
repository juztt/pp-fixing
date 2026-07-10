# AI Rules

## เมื่อ AI ช่วยเขียนโค้ด PP Framework

1. **อ่าน `README.md`** และ specs/ ทั้งหมดก่อน
2. **อ่านไฟล์ที่เกี่ยวข้อง** ก่อนแก้ไข
3. **อธิบายสั้นๆ** ว่าจะแก้ไขอะไร ที่ไหน ทำไม
4. **เขียนคอมเมนต์ภาษาไทย** ในส่วนที่ซับซ้อน
5. **ทดสอบ** ว่ารันได้ก่อนส่งคืน
6. **ไม่เพิ่มฟีเจอร์นอกขอบเขต** ที่ผู้ใช้ไม่ได้ขอ

## กฎ Extend Only

- ถ้ามีไฟล์/ฟังก์ชัน/ตารางที่ **ทำงานได้ดีอยู่แล้ว** → ห้ามลบ ห้ามแก้
- ต้องการเพิ่มความสามารถ → **สร้างใหม่** (ไฟล์ใหม่, ตารางใหม่, route ใหม่)
- ถ้าจำเป็นต้องแก้ไขจริงๆ → ให้ถามผู้ใช้ก่อนและอธิบายเหตุผล

## สิ่งที่ห้ามทำ

- ❌ ห้าม commit `node_modules/`, `.env`, `data/*.sqlite`
- ❌ ห้าม hardcode ค่า secret ในโค้ด
- ❌ ห้ามใช้ `eval()`, `new Function()` กับ user input
- ❌ ห้ามเก็บ password แบบ plain text
- ❌ ห้ามเปิด CORS กว้างเกินไปใน production
- ❌ ห้าม `console.log` ค่าที่เป็นความลับ
- ❌ ห้ามแก้ไขไฟล์ migration ที่รันไปแล้ว

## เมื่อไม่แน่ใจ

ถ้า AI ไม่แน่ใจว่า:
- ไฟล์นี้ควรอยู่โฟลเดอร์ไหน
- ใช้วิธีไหนดี
- กฎข้อไหนต้องยกเว้น

→ **หยุดและถามผู้ใช้ก่อน** — ดีกว่าถาม 1 ครั้ง ดีกว่าแก้ทีหลัง 10 ครั้ง

## Tech Stack

✅ **ใช้ได้**:
- HTML5, CSS3 (เขียนเอง)
- Vanilla JavaScript (ES6+)
- Node.js (>= 18)
- Express
- SQLite (better-sqlite3)
- EJS
- bcryptjs, express-session, helmet, multer

❌ **ห้ามใช้**:
- React, Next.js, Vue, Angular, Svelte
- Bootstrap, Tailwind, jQuery, Lodash
- TypeScript
- Webpack, Vite, Parcel
- MySQL, PostgreSQL, MongoDB
- ORM หนักๆ
