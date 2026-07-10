# ROADMAP.md — แผนพัฒนาในอนาคต

---

## Completed

### Phase 1: Foundation (v1.0.0)
- [x] MVC Architecture
- [x] SQLite Database
- [x] Authentication System
- [x] Mobile First CSS
- [x] Basic Middleware

### Phase 2: Core Features (v2.0.0)
- [x] User CRUD
- [x] Dark Theme
- [x] Backup/Restore
- [x] Import/Export
- [x] File Upload
- [x] Logger UI
- [x] Role-based Sidebar

### Phase 3: Production Ready (v3.0.0)
- [x] Component System (12 components)
- [x] Theme Engine (light/dark/auto + 5 colors)
- [x] Menu System (auto filter by permission)
- [x] Permission System (19 permission keys)
- [x] Module Loader (auto-scan)
- [x] Helper System (format, string, flash)
- [x] Standard Response
- [x] Validation Helper
- [x] Logger แยกหมวด (6 categories)
- [x] Routes แยกไฟล์
- [x] Documentation ครบถ้วน

---

## In Progress

### Phase 4: API & Integrations
- [ ] REST API
- [ ] API Documentation (Swagger/OpenAPI)
- [ ] Activity Log
- [ ] Multi-language support (i18n)

---

## Next Version (v3.1.0)

### API REST
- [ ] RESTful API สำหรับ resources หลัก
- [ ] API Authentication (token-based)
- [ ] API rate limiting
- [ ] API versioning

### Activity Log
- [ ] บันทึกการเปลี่ยนแปลงทุกอย่าง
- [ ] ดู activity log ในหน้าเว็บ
- [ ] Filter activity by user/type/date

### Multi-language
- [ ] รองรับภาษาอังกฤษ
- [ ] รองรับภาษาจีน
- [ ] เปลี่ยนภาษาได้ใน settings

---

## Future Versions

### v3.2.0: Real-time & Notifications

#### WebSocket
- [ ] Real-time updates
- [ ] Live notification
- [ ] Online users list

#### Notification System
- [ ] Email notifications
- [ ] In-app notifications
- [ ] Notification preferences

### v3.3.0: Security & Auth

#### Enhanced Security
- [ ] Two-Factor Authentication (2FA)
- [ ] Password reset via email
- [ ] Login attempt limiting
- [ ] IP blocking

#### User Registration
- [ ] หน้าสมัครสมาชิก
- [ ] Email verification
- [ ] Password strength indicator

### v3.4.0: Reports & Analytics

#### Reports
- [ ] Dashboard with charts
- [ ] Export reports to PDF
- [ ] Scheduled reports

#### Analytics
- [ ] User activity tracking
- [ ] Page views
- [ ] Export analytics data

### v3.5.0: File Manager & Media

#### File Manager
- [ ] หน้าจัดการไฟล์
- [ ] Preview images
- [ ] Delete multiple files
- [ ] Folder organization

#### Media Library
- [ ] Image compression
- [ ] Thumbnail generation
- [ ] Media search

---

## Future Modules

### High Priority
- [ ] **Inventory Module** — ระบบคลังสินค้า
- [ ] **POS Module** — ระบบขายหน้าร้าน
- [ ] **Report Module** — รายงาน/Analytics

### Medium Priority
- [ ] **Repair Module** — ระบบแจ้งซ่อม
- [ ] **Customer Module** — ระบบลูกค้า
- [ ] **Supplier Module** — ระบบซัพพลายเออร์

### Low Priority
- [ ] **Email Template Module** — ระบบอีเมล
- [ ] **SMS Module** — ระบบ SMS
- [ ] **Chat Module** — ระบบแชท

---

## Technical Debt

### ที่ต้องทำ
- [ ] เขียน Unit Tests
- [ ] เพิ่ม API Documentation (Swagger)
- [ ] ปรับปรุง Error Handling
- [ ] เพิ่ม Caching layer

### ที่อาจทำ
- [ ] เปลี่ยน session store เป็น Redis (ถ้ามีหลาย instances)
- [ ] เพิ่ม GraphQL support
- [ ] Containerization (Docker)

---

## Ideas

### ที่น่าสนใจ
- [ ] PWA support (offline mode)
- [ ] Mobile app (React Native หรือ Flutter)
- [ ] Multi-tenant support
- [ ] AI-powered features (auto-categorize, recommendations)

### Performance
- [ ] Database indexing optimization
- [ ] Query caching
- [ ] Lazy loading
- [ ] Image lazy loading

---

## Version History

| Version | วันที่ | Status |
|---------|--------|--------|
| 3.0.0 | 2026-07-09 | Latest |
| 2.0.0 | 2026-07-09 | Previous |
| 1.0.0 | 2026-07-09 | Initial |

---

## Contributing to Roadmap

ถ้าต้องการเสนอ feature ใหม่:

1. สร้าง Issue ใน GitHub
2. อธิบาย use case
3. อธิบายว่าทำไมสำคัญ
4. เสนอ priority

---

**หมายเหตุ:** Roadmap นี้เป็นแผนเบื้องต้น อาจเปลี่ยนแปลงตาม feedback และความต้องการของผู้ใช้
