# API.md — API Routes

> เอกสารนี้รวบรวม routes ทั้งหมดในระบบ
> ทุก route ที่ต้องการ authentication ต้องมี session cookie

---

## Authentication

### POST /login

เข้าสู่ระบบ

**Method**: POST
**Auth**: Guest only
**Permission**: —
**Controller**: `authController.login`

**Request Body**:
| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| username | string | ✅ | ชื่อผู้ใช้ |
| password | string | ✅ | รหัสผ่าน |

**Response**:
- Success: 302 Redirect to `/dashboard`
- Error: 400/401 Render login page with error

**Validation**:
- username: ต้องเป็น a-z, A-Z, 0-9, _ ความยาว 3-32 ตัว
- password: ต้องมีความยาวอย่างน้อย 6 ตัว

---

### GET /logout
### POST /logout

ออกจากระบบ

**Method**: GET, POST
**Auth**: Any (logged in)
**Permission**: —
**Controller**: `authController.logout`

**Response**:
- Success: 302 Redirect to `/login`

---

## Dashboard

### GET /dashboard

หน้าแดชบอร์ดหลัก

**Method**: GET
**Auth**: Required
**Permission**: `dashboard.view`
**Controller**: `dashboardController.index`

**Response**:
- Success: 200 Render `dashboard/index.ejs`

**Data**:
| Variable | Type | คำอธิบาย |
|----------|------|----------|
| stats.totalUsers | number | จำนวนผู้ใช้ทั้งหมด |
| stats.currentUser | object | ข้อมูลผู้ใช้ปัจจุบัน |

---

## Settings

### GET /settings

หน้าตั้งค่าระบบ

**Method**: GET
**Auth**: Required
**Permission**: `settings.view`
**Controller**: `settingController.index`

**Response**:
- Success: 200 Render `settings/index.ejs`

**Data**:
| Variable | Type | คำอธิบาย |
|----------|------|----------|
| settings | object | { key: value } |
| primaryColors | array | ตัวเลือกสีหลัก |

---

### POST /settings

บันทึกการตั้งค่า

**Method**: POST
**Auth**: Required
**Permission**: `settings.update`
**Controller**: `settingController.update`

**Request Body**:
| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| shop_name | string | ❌ | ชื่อร้าน |
| logo_url | string | ❌ | URL โลโก้ |
| primary_color | string | ✅ | สีหลัก (#hex) |
| theme | string | ✅ | ธีม (light/dark/auto) |

**Validation**:
- theme: ต้องเป็น light, dark, หรือ auto
- primary_color: ต้องเป็น hex color (#RRGGBB)

**Response**:
- Success: 302 Redirect to `/settings?saved=1`
- Error: 302 Redirect to `/settings?error=...`

---

## Users

### GET /users

รายการผู้ใช้

**Method**: GET
**Auth**: Required
**Permission**: `users.view`
**Controller**: `userController.index`
**Route**: `routes/users.js`

**Query Parameters**:
| Param | Type | คำอธิบาย |
|-------|------|----------|
| q | string | ค้นหาชื่อ/อีเมล |
| role | string | กรองตาม role |
| status | string | กรองตามสถานะ (active/inactive) |

**Response**:
- Success: 200 Render `users/index.ejs`

---

### GET /users/new

ฟอร์มเพิ่มผู้ใช้

**Method**: GET
**Auth**: Required
**Permission**: `users.create`
**Controller**: `userController.showCreate`

**Response**:
- Success: 200 Render `users/form.ejs` (mode: create)

---

### POST /users

สร้างผู้ใช้ใหม่

**Method**: POST
**Auth**: Required
**Permission**: `users.create`
**Controller**: `userController.create`

**Request Body**:
| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| username | string | ✅ | ชื่อผู้ใช้ |
| password | string | ✅ | รหัสผ่าน |
| full_name | string | ❌ | ชื่อ-นามสกุล |
| email | string | ❌ | อีเมล |
| role | string | ❌ | บทบาท (user/admin) |
| is_active | on/1 | ❌ | เปิดใช้งาน |

**Validation**:
- username: a-z, A-Z, 0-9, _ ความยาว 3-32 ตัว
- password: ความยาวอย่างน้อย 6 ตัว
- email: รูปแบบอีเมล
- role: ต้องเป็น user หรือ admin

**Response**:
- Success: 302 Redirect to `/users?created=1`
- Error: 400 Render `users/form.ejs` with errors

---

### GET /users/:id/edit

ฟอร์มแก้ไขผู้ใช้

**Method**: GET
**Auth**: Required
**Permission**: `users.edit`
**Controller**: `userController.showEdit`

**Response**:
- Success: 200 Render `users/form.ejs` (mode: edit)
- Not Found: 404 Render `errors/404.ejs`

---

### POST /users/:id

อัปเดตผู้ใช้

**Method**: POST
**Auth**: Required
**Permission**: `users.edit`
**Controller**: `userController.update`

**Request Body**:
| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| full_name | string | ❌ | ชื่อ-นามสกุล |
| email | string | ❌ | อีเมล |
| role | string | ❌ | บทบาท |
| is_active | on/1 | ❌ | เปิดใช้งาน |

**Response**:
- Success: 302 Redirect to `/users?updated=1`
- Error: 400 Render `users/form.ejs` with errors

---

### POST /users/:id/delete

ลบผู้ใช้

**Method**: POST
**Auth**: Required
**Permission**: `users.delete`
**Controller**: `userController.delete`

**Validation**:
- ไม่สามารถลบตัวเองได้

**Response**:
- Success: 302 Redirect to `/users?deleted=1`
- Error: 302 Redirect to `/users?error=...`

---

### POST /users/:id/toggle

สลับสถานะ active/inactive

**Method**: POST
**Auth**: Required
**Permission**: `users.toggle`
**Controller**: `userController.toggle`

**Response**:
- Success: 302 Redirect to `/users?updated=1`

---

### GET /users/:id/password

ฟอร์มเปลี่ยนรหัสผ่าน

**Method**: GET
**Auth**: Required
**Permission**: `users.change_password`
**Controller**: `userController.showChangePassword`

**Response**:
- Success: 200 Render `users/password.ejs`

---

### POST /users/:id/password

เปลี่ยนรหัสผ่าน

**Method**: POST
**Auth**: Required
**Permission**: `users.change_password`
**Controller**: `userController.changePassword`

**Request Body**:
| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| new_password | string | ✅ | รหัสผ่านใหม่ |
| confirm_password | string | ✅ | ยืนยันรหัสผ่านใหม่ |

**Validation**:
- new_password: ความยาวอย่างน้อย 6 ตัว
- confirm_password: ต้องตรงกับ new_password

**Response**:
- Success: 302 Redirect to `/users?updated=1`
- Error: 400 Render `users/password.ejs` with errors

---

## Data (Import/Export)

### GET /data

หน้านำเข้า/ส่งออกข้อมูล

**Method**: GET
**Auth**: Required
**Permission**: `data.view`
**Controller**: `dataController.index`
**Route**: `routes/data.js`

**Response**:
- Success: 200 Render `data/index.ejs`

**Data**:
| Variable | Type | คำอธิบาย |
|----------|------|----------|
| tables | array | รายชื่อตารางใน DB |

---

### GET /data/export/:table

ส่งออกข้อมูล

**Method**: GET
**Auth**: Required
**Permission**: `data.export`
**Controller**: `dataController.exportData`

**Parameters**:
| Param | Type | คำอธิบาย |
|-------|------|----------|
| table | string | ชื่อตาราง |
| format | string | json (default) หรือ csv |

**Response**:
- Success: File download (JSON หรือ CSV)
- Error: 400 Bad Request

---

### POST /data/import/:table

นำเข้าข้อมูล

**Method**: POST
**Auth**: Required
**Permission**: `data.import`
**Controller**: `dataController.importData`
**Upload**: multipart/form-data, field name: `import`

**Parameters**:
| Param | Type | คำอธิบาย |
|-------|------|----------|
| table | string | ชื่อตาราง |

**Accepted Files**: `.json`, `.csv`

**Response**:
- Success: 302 Redirect to `/data?imported=N`
- Error: 302 Redirect to `/data?error=...`

---

## Upload

### GET /upload

หน้าอัปโหลดไฟล์

**Method**: GET
**Auth**: Required
**Permission**: `upload.view`
**Controller**: `uploadController.index`
**Route**: `routes/upload.js`

**Response**:
- Success: 200 Render `upload/index.ejs`

**Data**:
| Variable | Type | คำอธิบาย |
|----------|------|----------|
| images | array | รายการรูปภาพที่อัปโหลด |
| files | array | รายการไฟล์ที่อัปโหลด |

---

### POST /upload/image

อัปโหลดรูปภาพ

**Method**: POST
**Auth**: Required
**Permission**: `upload.file`
**Controller**: `uploadController.uploadImage`
**Upload**: multipart/form-data, field name: `image`

**Accepted**: รูปภาพเท่านั้น (image/*)

**Response**:
- Success: 302 Redirect to `/upload?uploaded=...`
- Error: 302 Redirect to `/upload?error=...`

---

### POST /upload/file

อัปโหลดไฟล์ทั่วไป

**Method**: POST
**Auth**: Required
**Permission**: `upload.file`
**Controller**: `uploadController.uploadFile`
**Upload**: multipart/form-data, field name: `file`

**Response**:
- Success: 302 Redirect to `/upload?uploaded=...`
- Error: 302 Redirect to `/upload?error=...`

---

## Backup

### GET /backup

หน้าสำรอง/กู้คืนข้อมูล

**Method**: GET
**Auth**: Required
**Permission**: `backup.view`
**Controller**: `backupController.index`
**Route**: `routes/backup.js`

**Response**:
- Success: 200 Render `backup/index.ejs`

---

### GET /backup/download

ดาวน์โหลดไฟล์ backup

**Method**: GET
**Auth**: Required
**Permission**: `backup.download`
**Controller**: `backupController.download`

**Response**:
- Success: File download (`.sqlite`)

---

### POST /backup/restore

กู้คืนฐานข้อมูล

**Method**: POST
**Auth**: Required
**Permission**: `backup.restore`
**Controller**: `backupController.restore`
**Upload**: multipart/form-data, field name: `database`

**Accepted**: `.sqlite`, `.db`

**Response**:
- Success: 302 Redirect to `/login?restored=1`
- Error: 302 Redirect to `/backup?error=...`

---

## Logs

### GET /logs

หน้าดู log

**Method**: GET
**Auth**: Required
**Permission**: `logs.view`
**Controller**: `logController.index`
**Route**: `routes/logs.js`

**Query Parameters**:
| Param | Type | คำอธิบาย |
|-------|------|----------|
| file | string | ชื่อไฟล์ log |
| level | string | กรองตามระดับ (INFO, WARN, ERROR) |
| search | string | ค้นหาข้อความ |
| limit | number | จำนวนบรรทัด (default: 200) |

**Response**:
- Success: 200 Render `log/index.ejs`

**Data**:
| Variable | Type | คำอธิบาย |
|----------|------|----------|
| files | array | รายชื่อไฟล์ log |
| currentFile | string | ไฟล์ที่กำลังดู |
| entries | array | รายการ log |

---

### POST /logs/clear

ลบ log ทั้งหมด

**Method**: POST
**Auth**: Required
**Permission**: `logs.clear`
**Controller**: `logController.clear`

**Response**:
- Success: 302 Redirect to `/logs?cleared=1`

---

### POST /logs/delete

ลบไฟล์ log เฉพาะ

**Method**: POST
**Auth**: Required
**Permission**: `logs.delete`
**Controller**: `logController.delete`

**Request Body**:
| Field | Type | Required | คำอธิบาย |
|-------|------|----------|----------|
| file | string | ✅ | ชื่อไฟล์ log |

**Response**:
- Success: 302 Redirect to `/logs?deleted=1`

---

## Health Check

### GET /health

ตรวจสอบสถานะเซิร์ฟเวอร์

**Method**: GET
**Auth**: None (public)

**Response**:
```json
{
  "success": true,
  "message": "PP Framework ทำงานปกติ",
  "timestamp": "2026-07-09T10:00:00.000Z",
  "uptime": 1234.56,
  "env": "development"
}
```

---

## Error Responses

### 401 Unauthorized

```json
{
  "success": false,
  "message": "กรุณาเข้าสู่ระบบก่อน"
}
```

### 403 Forbidden

```json
{
  "success": false,
  "message": "ไม่มีสิทธิ์เข้าถึง"
}
```

### 404 Not Found

```json
{
  "success": false,
  "message": "ไม่พบ API endpoint ที่เรียก"
}
```

### 422 Validation Error

```json
{
  "success": false,
  "message": "ข้อมูลไม่ถูกต้อง",
  "errors": {
    "username": ["ต้องระบุ"],
    "email": ["รูปแบบอีเมลไม่ถูกต้อง"]
  }
}
```
