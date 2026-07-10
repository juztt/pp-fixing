# PERMISSIONS.md — ระบบสิทธิ์

---

## ภาพรวม

Permission System ควบคุมการเข้าถึง routes และ features ต่างๆ

**ที่อยู่:** `config/permissions.js`

**หลักการ:**
- Permissions ถูก hard-code ไว้ในไฟล์เดียว
- ง่ายต่อการ maintain
- ไม่ต้อง query database สำหรับตรวจสอบสิทธิ์

---

## Roles

### ปัจจุบันมี 2 roles

| Role | คำอธิบาย | Permissions |
|------|----------|-------------|
| `admin` | ผู้ดูแลระบบ | ทุก permission (19 keys) |
| `user` | ผู้ใช้ทั่วไป | เฉพาะ dashboard + settings |

### Future Roles (ที่อาจเพิ่ม)

| Role | คำอธิบาย |
|------|----------|
| `staff` | พนักงาน (ดูได้อย่างเดียว) |
| `manager` | ผู้จัดการ (เพิ่ม/แก้ไขได้บางส่วน) |
| `cashier` | แคชเชียร์ (POS เท่านั้น) |

---

## Permission Keys

### Dashboard

| Key | คำอธิบาย |
|-----|----------|
| `dashboard.view` | ดูหน้าแดชบอร์ด |

---

### Users

| Key | คำอธิบาย |
|-----|----------|
| `users.view` | ดูรายชื่อผู้ใช้ |
| `users.create` | สร้างผู้ใช้ใหม่ |
| `users.edit` | แก้ไขข้อมูลผู้ใช้ |
| `users.delete` | ลบผู้ใช้ |
| `users.toggle` | สลับสถานะ active/inactive |
| `users.change_password` | เปลี่ยนรหัสผ่าน |

---

### Settings

| Key | คำอธิบาย |
|-----|----------|
| `settings.view` | ดูหน้าตั้งค่า |
| `settings.update` | บันทึกการตั้งค่า |

---

### Backup

| Key | คำอธิบาย |
|-----|----------|
| `backup.view` | ดูหน้าสำรอง/กู้คืน |
| `backup.download` | ดาวน์โหลดไฟล์ backup |
| `backup.restore` | กู้คืนจากไฟล์ backup |

---

### Data (Import/Export)

| Key | คำอธิบาย |
|-----|----------|
| `data.view` | ดูหน้านำเข้า/ส่งออก |
| `data.export` | ส่งออกข้อมูล |
| `data.import` | นำเข้าข้อมูล |

---

### Upload

| Key | คำอธิบาย |
|-----|----------|
| `upload.view` | ดูหน้าอัปโหลด |
| `upload.file` | อัปโหลดไฟล์ |

---

### Logs

| Key | คำอธิบาย |
|-----|----------|
| `logs.view` | ดู log |
| `logs.clear` | ลบ log ทั้งหมด |
| `logs.delete` | ลบไฟล์ log เฉพาะ |

---

## Access Matrix

### Admin

| Feature | View | Create | Edit | Delete | Other |
|---------|------|--------|------|--------|-------|
| Dashboard | ✅ | — | — | — | — |
| Users | ✅ | ✅ | ✅ | ✅ | toggle, password |
| Settings | ✅ | — | ✅ | — | — |
| Backup | ✅ | — | — | — | download, restore |
| Data | ✅ | — | — | — | export, import |
| Upload | ✅ | — | — | — | file |
| Logs | ✅ | — | — | — | clear, delete |

### User

| Feature | View | Create | Edit | Delete | Other |
|---------|------|--------|------|--------|-------|
| Dashboard | ✅ | — | — | — | — |
| Users | ❌ | ❌ | ❌ | ❌ | — |
| Settings | ✅ | — | ✅ | — | — |
| Backup | ❌ | — | — | — | — |
| Data | ❌ | — | — | — | — |
| Upload | ❌ | — | — | — | — |
| Logs | ❌ | — | — | — | — |

---

## วิธีใช้

### ใน Routes

```js
const { PERMISSIONS } = require('../config/permissions');
const { requirePermission } = require('../config/permissions');

// ใช้เป็น middleware
router.get('/users', requireAuth, requirePermission(PERMISSIONS.USERS_VIEW), userController.index);
router.post('/users', requireAuth, requirePermission(PERMISSIONS.USERS_CREATE), userController.create);
```

### ใน Controllers

```js
const { PERMISSIONS } = require('../config/permissions');
```

### ใน Views

```ejs
<% if (hasPermission(currentUser, 'users.create')) { %>
  <a href="/users/new" class="btn btn-primary">+ เพิ่มผู้ใช้</a>
<% } %>
```

### ใน JavaScript

```js
// ผ่าน res.locals
if (res.locals.currentUser && hasPermission(res.locals.currentUser, 'users.delete')) {
  // show delete button
}
```

---

## hasPermission Function

```js
function hasPermission(user, permission) {
  if (!user || !user.role) return false;
  const perms = getPermissionsForRole(user.role);
  return perms.includes(permission);
}
```

**Parameters:**

| Param | Type | คำอธิบาย |
|-------|------|----------|
| user | object | user object จาก session |
| permission | string | permission key |

**Returns:** `true` หรือ `false`

---

## requirePermission Middleware

```js
function requirePermission(permission) {
  return function (req, res, next) {
    const user = (req.session && req.session.user) || null;

    if (!user) {
      // ไม่ได้ล็อกอิน → redirect /login
      return res.redirect('/login');
    }

    if (!hasPermission(user, permission)) {
      // ไม่มี permission → 403
      return res.status(403).render('errors/403', { ... });
    }

    next();
  };
}
```

**Behavior:**

| สถานะ | HTML Response | JSON Response |
|-------|---------------|----------------|
| ไม่ล็อกอิน | 302 → /login | 401 JSON |
| ไม่มี permission | 403 page | 403 JSON |

---

## เพิ่ม Permission ใหม่

### ขั้นตอน

1. เพิ่ม key ใน `config/permissions.js` → `PERMISSIONS` object
2. เพิ่ม key ใน `ROLE_PERMISSIONS.admin` array
3. เพิ่ม key ใน `ROLE_PERMISSIONS.user` (ถ้าต้องการ)
4. ใช้ใน routes ที่ต้องการ

### ตัวอย่าง

```js
// 1. เพิ่ม key
const PERMISSIONS = {
  // ... existing
  REPAIR_VIEW: 'repair.view',
  REPAIR_CREATE: 'repair.create',
  REPAIR_EDIT: 'repair.edit',
  REPAIR_DELETE: 'repair.delete',
};

// 2. เพิ่มใน admin
const ROLE_PERMISSIONS = {
  admin: [
    // ... existing
    PERMISSIONS.REPAIR_VIEW,
    PERMISSIONS.REPAIR_CREATE,
    PERMISSIONS.REPAIR_EDIT,
    PERMISSIONS.REPAIR_DELETE,
  ],
  // ...
};
```

---

## Role Management

ปัจจุบัน role ถูกกำหนดใน database (`users.role`)

**สามารถเปลี่ยนได้ผ่าน:**
- หน้าแก้ไขผู้ใช้ (`/users/:id/edit`)

**อนาคตอาจมี:**
- หน้าจัดการ roles แยก
- กำหนด permissions ตาม role ได้

---

## Security Notes

1. **ทุก protected route** ต้องใช้ `requirePermission`
2. **ไม่พึ่ง UI** ในการซ่อน features — เสริมด้วย permission check ที่ server
3. **Admin ควรมีน้อย** — สร้าง `user` role สำหรับผู้ใช้ทั่วไป
4. **ตรวจสอบ permission ซ้ำ** ใน service layer ถ้า logic ซับซ้อน
