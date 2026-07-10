# MODULES.md — Module System

---

## ภาพรวม

Module System ช่วยให้สามารถเพิ่ม features ใหม่โดยไม่ต้องแก้ไขโค้ดหลักของ framework

**หลักการ:**
- วาง module ใน `modules/` แล้ว framework จะ mount ให้อัตโนมัติ
- แต่ละ module มี routes, views, public เป็นของตัวเอง
- Menu ของ module ถูก merge เข้า sidebar อัตโนมัติ

---

## Current Modules

### ยังไม่มี Module

โฟลเดอร์ `modules/` ว่างเปล่าเริ่มต้น
สามารถเพิ่ม module ตามต้องการได้

---

## Future Modules (ตัวอย่าง)

### ที่อาจเพิ่มในอนาคต

| Module | คำอธิบาย | Priority |
|--------|----------|----------|
| `repair` | ระบบแจ้งซ่อม | Medium |
| `inventory` | ระบบคลังสินค้า | High |
| `pos` | ระบบขายหน้าร้าน | High |
| `report` | รายงาน/Analytics | Medium |
| `notification` | ระบบแจ้งเตือน | Low |

---

## Module Structure

```
modules/
└── <module-name>/
    ├── module.json      # ข้อมูล module (จำเป็น)
    ├── routes.js        # Express router (optional)
    ├── views/           # EJS views (optional)
    │   └── index.ejs
    └── public/          # static files (optional)
        ├── css/
        ├── js/
        └── img/
```

---

## module.json

ไฟล์นี้จำเป็นสำหรับทุก module

```json
{
  "name": "repair",
  "version": "1.0.0",
  "description": "ระบบแจ้งซ่อม",
  "author": "PP Framework",
  "route": "/repair",
  "enabled": true,
  "permissions": ["repair.view", "repair.create", "repair.edit", "repair.delete"],
  "menu": {
    "title": "แจ้งซ่อม",
    "icon": "tool",
    "route": "/repair",
    "permission": "repair.view"
  }
}
```

### Fields

| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| name | string | ✅ | ชื่อ module (ตรงกับชื่อโฟลเดอร์) |
| version | string | ✅ | เวอร์ชัน |
| description | string | ❌ | คำอธิบาย |
| author | string | ❌ | ผู้พัฒนา |
| route | string | ❌ | base route (default: `/name`) |
| enabled | boolean | ❌ | เปิด/ปิด module (default: true) |
| permissions | array | ❌ | permissions ที่ module ใช้ |
| menu | object | ❌ | ข้อมูล menu |

### Menu Object

| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| title | string | ✅ | ข้อความที่แสดงใน sidebar |
| icon | string | ❌ | icon key (CSS data-icon) |
| route | string | ❌ | route ของ menu (default: module.route) |
| permission | string | ❌ | permission ที่ต้องการ |

---

## routes.js

Express router สำหรับ module

```js
const express = require('express');
const router = express.Router();

const { PERMISSIONS } = require('../../config/permissions');
const { requirePermission } = require('../../config/permissions');

// GET /repair (หรือ /<module-route>)
router.get('/', requirePermission(PERMISSIONS.REPAIR_VIEW || 'dashboard.view'), (req, res) => {
  return res.render('repair/index', { title: 'แจ้งซ่อม' });
});

// GET /repair/new
router.get('/new', requirePermission(PERMISSIONS.REPAIR_CREATE || 'dashboard.view'), (req, res) => {
  return res.render('repair/form', { title: 'แจ้งซ่อมใหม่', mode: 'create' });
});

// POST /repair
router.post('/', requirePermission(PERMISSIONS.REPAIR_CREATE || 'dashboard.view'), (req, res) => {
  // สร้างรายการซ่อม
  return res.redirect('/repair?created=1');
});

module.exports = router;
```

**หมายเหตุ:**
- Permission ที่ไม่มีใน `config/permissions.js` จะไม่ทำงาน
- ต้องเพิ่ม permission ใน `config/permissions.js` ก่อน

---

## Views

Views ของ module วางใน `modules/<name>/views/`

### การเรียกใช้ Layout

Module สามารถใช้ layout หลักของ framework:

```ejs
<%- include('../../views/layouts/main', {
  title: 'แจ้งซ่อม',
  body: `
    <h1>แจ้งซ่อม</h1>
    <p>รายการแจ้งซ่อม</p>
  `
}) %>
```

หรือใช้ partials:

```ejs
<%- include('../../views/partials/header') %>
<%- include('../../views/partials/sidebar') %>

<main>
  <h1>แจ้งซ่อม</h1>
</main>

<%- include('../../views/partials/footer') %>
```

---

## Public Files

Static files วางใน `modules/<name>/public/`

```
modules/repair/
└── public/
    ├── css/
    │   └── repair.css
    └── js/
        └── repair.js
```

**URL สำหรับเข้าถึง:**
- `/modules/repair/css/repair.css`
- `/modules/repair/js/repair.js`

---

## Dependency

Module สามารถ import ได้จาก:

| Dependency | Path |
|------------|------|
| Models | `../../models/User` |
| Services | `../../services/authService` |
| Config | `../../config/permissions` |
| Utils | `../../utils/logger` |
| Helpers | `../../helpers` |

**ตัวอย่าง:**

```js
const { User } = require('../../models');
const { authService } = require('../../services');
const logger = require('../../utils/logger');
```

---

## วิธีติดตั้ง Module

1. **Download หรือสร้าง module**
2. **วางในโฟลเดอร์ `modules/`**
   ```
   modules/repair/
   ```
3. **สร้างไฟล์ `module.json`** (จำเป็น)
4. **เพิ่ม routes** (ถ้ามี)
5. **Restart เซิร์ฟเวอร์** — framework จะ mount อัตโนมัติ
6. **เพิ่ม permission** ใน `config/permissions.js` (ถ้าต้องการ granular control)
7. **อัปเดต Documentation**

---

## Module Loader

`core/moduleLoader.js` จัดการ:

### 1. Scan Module

```js
function listModules() {
  // อ่านโฟลเดอร์ modules/
  // ตรวจสอบว่ามี module.json
  // ส่งคืน array ของ module objects
}
```

### 2. Mount Routes

```js
// routes/repair.js ถูก mount ที่ /repair
app.use('/repair', require('modules/repair/routes.js'));
```

### 3. Expose Public

```js
// public files ถูก serve ที่ /modules/repair
app.use('/modules/repair', express.static('modules/repair/public'));
```

### 4. Add Views

```js
// views ถูกเพิ่มเข้า EJS view paths
app.set('views', [..., 'modules/repair/views']);
```

### 5. Merge Menu

```js
// menu ของ module ถูก merge เข้า sidebar
const moduleMenuItems = moduleLoader.getModuleMenuItems();
// → [{ id: 'module-repair', title: 'แจ้งซ่อม', ... }]
```

---

## ตัวอย่าง Module

### ตัวอย่าง: repair module

```
modules/repair/
├── module.json
├── routes.js
├── views/
│   ├── index.ejs
│   └── form.ejs
└── public/
    └── css/
        └── repair.css
```

### module.json

```json
{
  "name": "repair",
  "version": "1.0.0",
  "description": "ระบบแจ้งซ่อม",
  "route": "/repair",
  "enabled": true,
  "menu": {
    "title": "แจ้งซ่อม",
    "icon": "tool",
    "route": "/repair",
    "permission": "dashboard.view"
  }
}
```

### routes.js

```js
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('repair/index', { title: 'แจ้งซ่อม' });
});

router.get('/new', (req, res) => {
  res.render('repair/form', { title: 'แจ้งซ่อมใหม่' });
});

module.exports = router;
```

---

## Best Practices

1. **ใช้ prefix** สำหรับ permissions ของ module เช่น `repair.view`
2. **เพิ่ม permission** ใน `config/permissions.js` ก่อนใช้
3. **ใช้ `enabled: false`** เพื่อปิด module ชั่วคราว
4. **เก็บ version** เพื่อ track การเปลี่ยนแปลง
5. **อย่า hardcode** path หรือ config — ใช้ `require` จาก framework
