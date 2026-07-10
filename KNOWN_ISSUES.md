# KNOWN_ISSUES.md — ปัญหาที่ทราบแล้ว

---

## Known Bugs

### ไม่มี

*ไม่มี bug ที่ทราบแล้วในเวอร์ชันปัจจุบัน*

ถ้าพบ bug โปรดรายงานผ่าน GitHub Issues

---

## Limitations

### Session Storage

**ปัญหา:** Session ถูกเก็บใน memory (express-session default)

**ผลกระทบ:**
- เมื่อ restart เซิร์ฟเวอร์ session จะหายทั้งหมด
- ถ้ามีหลาย instances (load balancer) session จะไม่ shared กัน

**Workaround:**
- ใช้ `SESSION_MAX_AGE` เพื่อกำหนด expiry
- ถ้าต้องการ multi-instance ใช้ Redis session store

**Future Fix:**
- เพิ่ม Redis session store ใน Phase 4+

---

### SQLite Limitations

**ปัญหา:** SQLite เป็น file-based database

**ผลกระทบ:**
- ไม่รองรับ concurrent writes ที่ดีเท่ากับ server-based DB
- Lock contention เมื่อมีหลาย connections

**Workaround:**
- ใช้ WAL mode (เปิดอยู่แล้วใน `database/index.js`)
- จำกัดจำนวน connections

**Future Fix:**
- Migration path ไปยัง PostgreSQL ถ้าต้องการ scale

---

### EJS Template

**ปัญหา:** `require()` ไม่ทำงานใน EJS views

**ผลกระทบ:**
- ไม่สามารถ import modules โดยตรงใน view

**Workaround:**
- ใช้ `res.locals` เพื่อส่ง data ไป view
- ใช้ global functions ที่ถูก require มาแล้วใน app.js

**Future Fix:**
- ไม่มี (EJS limitation ตาม design)

---

### Auto Theme Detection

**ปัญหา:** Theme `auto` ตรวจจับ system preference แต่อาจมี delay

**ผลกระทบ:**
- อาจเห็น theme ที่ไม่ตรงกับ system ชั่วคราวขณะโหลด

**Workaround:**
- ใช้ JavaScript `initAutoTheme()` ใน `public/js/main.js`
- วาง `<script>` ก่อน `</body>`

**Future Fix:**
- ใช้ CSS media query สำหรับ initial theme

---

## Workarounds

### Session หายหลัง Restart

**ปัญหา:** Session หายเมื่อ restart เซิร์ฟเวอร์

**Workaround:**
1. ตั้ง `SESSION_MAX_AGE` ให้นานขึ้น
2. หลีกเลี่ยงการ restart บ่อย
3. ใช้ PM2 หรือ systemd เพื่อ graceful reload

---

### View Cache ใน Development

**ปัญหา:** ต้อง restart ทุกครั้งที่แก้ไข view

**Workaround:**
- `app.js` ปิด view cache ใน development mode อัตโนมัติ
- ใช้ `npm run dev` (node --watch) สำหรับ auto-reload

---

### CSRF Protection

**ปัญหา:** ไม่มี CSRF protection ในเวอร์ชันปัจจุบัน

**ผลกระทบ:**
- อาจมีช่องโหว่ต่อ CSRF attacks

**Workaround:**
- ใช้ SameSite cookie attribute (ตั้งค่าแล้ว)
- หลีกเลี่ยงการใช้ GET สำหรับ actions ที่เปลี่ยนแปลงข้อมูล

**Future Fix:**
- เพิ่ม CSRF token ใน Phase 4

---

## Future Fixes

### Phase 4 (Planned)
- [ ] CSRF Protection
- [ ] Redis Session Store
- [ ] API Rate Limiting

### Phase 5 (Planned)
- [ ] Two-Factor Authentication
- [ ] Password Reset via Email
- [ ] Enhanced Password Policy

---

## Reporting Issues

ถ้าพบปัญหาใหม่:

1. ตรวจสอบว่ามี issue นี้ใน GitHub หรือยัง
2. สร้าง issue ใหม่พร้อม:
   - คำอธิบายปัญหา
   - ขั้นตอนที่ทำให้เกิดปัญหา
   - Expected vs Actual behavior
   - Error logs (ถ้ามี)
   - Environment (Node.js version, OS, etc.)

---

## Version History

| Version | Issues | Fixed |
|---------|--------|-------|
| 3.0.0 | 0 | — |
| 2.0.0 | 0 | — |
| 1.0.0 | 0 | — |
