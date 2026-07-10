# TODO.md — รายการสิ่งที่ต้องทำ

---

## Completed

### Documentation (2026-07-09)
- [x] สร้าง README.md
- [x] สร้าง AI_START_HERE.md
- [x] สร้าง PROJECT.md
- [x] สร้าง ARCHITECTURE.md
- [x] สร้าง TECH_STACK.md
- [x] สร้าง DATABASE.md
- [x] สร้าง API.md
- [x] สร้าง MODULES.md
- [x] สร้าง COMPONENTS.md
- [x] สร้าง ROUTES.md
- [x] สร้าง PERMISSIONS.md
- [x] สร้าง DEPLOY.md
- [x] สร้าง BACKUP.md
- [x] อัปเดต CHANGELOG.md
- [x] สร้าง ROADMAP.md
- [x] สร้าง TODO.md (ไฟล์นี้)
- [x] สร้าง KNOWN_ISSUES.md
- [x] สร้าง CONTRIBUTING.md

### Phase 3 Features (2026-07-09)
- [x] Component System (12 components)
- [x] Theme Engine
- [x] Menu System
- [x] Permission System
- [x] Module Loader
- [x] Helper System
- [x] Standard Response
- [x] Validation Helper
- [x] Logger แยกหมวด
- [x] Routes แยกไฟล์

---

## In Progress

### Documentation
- [ ] ตรวจสอบว่า documentation สอดคล้องกับ source code
- [ ] เพิ่มตัวอย่างในแต่ละ documentation file

---

## Planned

### Phase 4: API & Integrations
- [ ] REST API สำหรับ users
- [ ] REST API สำหรับ settings
- [ ] REST API สำหรับ data export
- [ ] API Authentication (JWT)
- [ ] API rate limiting

### Phase 4: Activity Log
- [ ] สร้างตาราง activity_logs
- [ ] สร้าง migration
- [ ] สร้าง service
- [ ] สร้าง controller
- [ ] สร้าง view

### Phase 4: i18n
- [ ] ตั้งค่า i18n library
- [ ] สร้างไฟล์ภาษา (en, zh)
- [ ] แปลง UI strings
- [ ] เพิ่ม language switcher

---

## Technical Debt

### High Priority
- [ ] เขียน Unit Tests
- [ ] เพิ่ม API Documentation (Swagger)
- [ ] ปรับปรุง Error Handling

### Medium Priority
- [ ] เพิ่ม CSRF Protection
- [ ] เพิ่ม Input Sanitization
- [ ] ปรับปรุง Password Policy

### Low Priority
- [ ] เปลี่ยน session store เป็น Redis
- [ ] เพิ่ม GraphQL support
- [ ] Containerization (Docker)

---

## Features ที่อาจเพิ่ม

### User Management
- [ ] User profile page
- [ ] Avatar upload
- [ ] Password expiration
- [ ] Login history

### Dashboard
- [ ] Charts/Graphs
- [ ] Quick actions
- [ ] Recent activity
- [ ] Statistics widgets

### Settings
- [ ] Email settings
- [ ] Notification settings
- [ ] Appearance settings
- [ ] Security settings

### Backup
- [ ] Auto backup schedule
- [ ] Cloud storage integration
- [ ] Backup history

---

## Bug Fixes

*ยังไม่พบ bug ที่รายงาน*

---

## Research

- [ ] Redis for session storage
- [ ] PostgreSQL migration path
- [ ] GraphQL vs REST
- [ ] PWA implementation
- [ ] Mobile app (React Native)

---

## Notes

### ลำดับความสำคัญ

1. **High** — ต้องทำก่อน (Security, Core features)
2. **Medium** — ควรทำ (Enhancements)
3. **Low** — ทำได้เลยถ้ามีเวลา (Nice to have)

### วิธีอัปเดต

เมื่อทำเสร็จหรือเปลี่ยนแผน:
1. อัปเดต TODO.md
2. อัปเดต CHANGELOG.md
3. Commit ด้วย message ที่ชัดเจน
