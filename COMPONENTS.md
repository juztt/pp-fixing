# COMPONENTS.md — Component System

---

## ภาพรวม

Component System ช่วยให้สร้าง UI ที่สม่ำเสมอโดยไม่ต้องเขียน HTML ซ้ำ

**12 Components ที่มี:**

| # | Component | คำอธิบาย |
|---|-----------|----------|
| 1 | button | ปุ่ม |
| 2 | card | การ์ด |
| 3 | table | ตาราง |
| 4 | badge | ป้ายสถานะ |
| 5 | alert | กล่องแจ้งเตือน |
| 6 | breadcrumb | เส้นทางนำทาง |
| 7 | pagination | แบ่งหน้า |
| 8 | empty-state | สถานะว่างเปล่า |
| 9 | loading | ตัวบ่งชี้กำลังโหลด |
| 10 | modal | Modal dialog |
| 11 | confirm-dialog | กล่องยืนยัน |
| 12 | toast | Toast notification |

---

## วิธีใช้

```ejs
<%- include('../components/<component-name>', { params }) %>
```

---

## Button

ปุ่มสำหรับการกระทำต่างๆ

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| variant | string | 'primary' | สไตล์ (primary/secondary/outline/danger/link) |
| size | string | 'md' | ขนาด (sm/md/lg) |
| label | string | — | ข้อความบนปุ่ม |
| icon | string | — | ไอคอน (emoji หรือ text) |
| href | string | — | URL (ถ้ามีจะเป็น link) |
| type | string | 'button' | HTML type (button/submit) |
| disabled | boolean | false | ปิดใช้งาน |
| confirm | string | — | ข้อความยืนยันก่อนคลิก |

**ตัวอย่าง:**

```ejs
<%- include('../components/button', { variant: 'primary', label: 'บันทึก', icon: '💾' }) %>
<%- include('../components/button', { variant: 'danger', label: 'ลบ', href: '/delete', confirm: 'ยืนยันการลบ?' }) %>
<%- include('../components/button', { variant: 'outline', label: 'ยกเลิก', href: '/users' }) %>
```

---

## Card

การ์ดสำหรับแสดงเนื้อหา

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| title | string | — | หัวข้อการ์ด |
| body | string | — | เนื้อหา (HTML string) |
| actions | string | — | ปุ่มหรือลิงก์ (HTML string) |
| class | string | — | CSS class เพิ่มเติม |

**ตัวอย่าง:**

```ejs
<%- include('../components/card', {
  title: 'ยอดขายวันนี้',
  body: '<p>฿12,500</p>',
  actions: '<a href="/report" class="btn btn-sm">ดูรายละเอียด</a>'
}) %>
```

---

## Table

ตารางสำหรับแสดงข้อมูล

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| columns | array | — | [{ key, label, render }] |
| rows | array | — | ข้อมูลแถว |
| empty | string | — | ข้อความเมื่อไม่มีข้อมูล |

**Columns:**

| Key | Type | คำอธิบาย |
|-----|------|----------|
| key | string | ชื่อ field |
| label | string | หัวข้อ column |
| render | function | (row) => HTML (optional) |

**ตัวอย่าง:**

```ejs
<%- include('../components/table', {
  columns: [
    { key: 'id', label: 'ID' },
    { key: 'username', label: 'ชื่อผู้ใช้' },
    { key: 'email', label: 'อีเมล' },
    {
      key: 'actions',
      label: 'จัดการ',
      render: (row) => `<a href="/users/${row.id}/edit">แก้ไข</a>`
    }
  ],
  rows: users
}) %>
```

---

## Badge

ป้ายสถานะ

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| variant | string | 'default' | สี (default/success/warning/danger/info) |
| label | string | — | ข้อความบนป้าย |
| size | string | 'sm' | ขนาด (sm/lg) |

**ตัวอย่าง:**

```ejs
<%- include('../components/badge', { variant: 'success', label: 'ใช้งาน' }) %>
<%- include('../components/badge', { variant: 'danger', label: 'ปิดใช้งาน' }) %>
<%- include('../components/badge', { variant: 'warning', label: 'รอดำเนินการ' }) %>
```

---

## Alert

กล่องแจ้งเตือน

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| variant | string | 'info' | ประเภท (success/info/warning/danger) |
| title | string | — | หัวข้อ (optional) |
| message | string | — | ข้อความ |
| errors | array | — | รายการ error |

**ตัวอย่าง:**

```ejs
<%- include('../components/alert', { variant: 'success', message: 'บันทึกเรียบร้อย' }) %>
<%- include('../components/alert', { variant: 'danger', title: 'เกิดข้อผิดพลาด', errors: ['กรุณากรอกชื่อผู้ใช้'] }) %>
```

---

## Breadcrumb

เส้นทางนำทาง

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| items | array | — | [{ label, url }] |

**ตัวอย่าง:**

```ejs
<%- include('../components/breadcrumb', {
  items: [
    { label: 'หน้าหลัก', url: '/dashboard' },
    { label: 'ผู้ใช้', url: '/users' },
    { label: 'แก้ไข' }
  ]
}) %>
```

---

## Pagination

แบ่งหน้า

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| page | number | 1 | หน้าปัจจุบัน |
| totalPages | number | 1 | จำนวนหน้าทั้งหมด |
| baseUrl | string | '' | URL base สำหรับลิงก์ |
| showInfo | boolean | true | แสดงข้อมูล "หน้า X จาก Y" |

**ตัวอย่าง:**

```ejs
<%- include('../components/pagination', { page: 1, totalPages: 10 }) %>
<%- include('../components/pagination', { page: currentPage, totalPages: totalPages, baseUrl: '/users?' }) %>
```

---

## Empty State

สถานะว่างเปล่า

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| icon | string | '📦' | ไอคอน |
| title | string | 'ไม่มีข้อมูล' | หัวข้อ |
| description | string | — | คำอธิบายเพิ่มเติม |
| action | string | — | HTML ของปุ่ม/ลิงก์ |

**ตัวอย่าง:**

```ejs
<%- include('../components/empty-state', {
  icon: '👤',
  title: 'ยังไม่มีผู้ใช้',
  description: 'คลิกปุ่มด้านล่างเพื่อเพิ่มผู้ใช้ใหม่',
  action: '<a href="/users/new" class="btn btn-primary">+ เพิ่มผู้ใช้</a>'
}) %>
```

---

## Loading

ตัวบ่งชี้กำลังโหลด

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| text | string | 'กำลังโหลด...' | ข้อความ |

**ตัวอย่าง:**

```ejs
<%- include('../components/loading') %>
<%- include('../components/loading', { text: 'กำลังบันทึก...' }) %>
```

---

## Modal

Modal dialog

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| id | string | — | ID ของ modal (จำเป็น) |
| title | string | — | หัวข้อ |
| size | string | 'md' | ขนาด (sm/md/lg) |
| body | string | — | เนื้อหา (HTML) |
| footer | string | — | ปุ่มด้านล่าง (HTML) |

**ตัวอย่าง:**

```ejs
<%- include('../components/modal', {
  id: 'confirm-delete',
  title: 'ยืนยันการลบ',
  body: '<p>คุณแน่ใจหรือไม่ที่จะลบรายการนี้?</p>',
  footer: '<button class="btn btn-danger" onclick="closeModal(\'confirm-delete\')">ลบ</button>'
}) %>

<!-- เปิด modal -->
<button onclick="openModal('confirm-delete')">เปิด</button>
```

**JavaScript API:**

```js
openModal('modal-id');    // เปิด modal
closeModal('modal-id');   // ปิด modal
```

---

## Confirm Dialog

กล่องยืนยันพร้อมใช้งาน

**Parameters:**

| Param | Type | Default | คำอธิบาย |
|-------|------|---------|----------|
| id | string | — | ID (จำเป็น) |
| title | string | 'ยืนยัน' | หัวข้อ |
| message | string | 'คุณแน่ใจหรือไม่?' | ข้อความ |
| confirmText | string | 'ตกลง' | ข้อความปุ่มยืนยัน |
| confirmVariant | string | 'danger' | สีปุ่มยืนยัน |
| cancelText | string | 'ยกเลิก' | ข้อความปุ่มยกเลิก |

**ตัวอย่าง:**

```ejs
<%- include('../components/confirm-dialog', {
  id: 'confirm-logout',
  title: 'ออกจากระบบ',
  message: 'คุณต้องการออกจากระบบใช่หรือไม่?',
  confirmText: 'ออกจากระบบ',
  confirmVariant: 'primary'
}) %>
```

**วิธีใช้:**

```js
PPConfirm.show({
  id: 'confirm-logout',
  onConfirm: () => { window.location.href = '/logout'; }
});
```

---

## Toast

Toast notification

**วิธีใช้:**

```js
// แสดง toast
PPToast.show({
  message: 'บันทึกเรียบร้อย',
  variant: 'success',  // success/info/warning/danger
  duration: 3000        // ms (default: 3000)
});

// ตัวอย่าง
PPToast.show({ message: 'บันทึกเรียบร้อย', variant: 'success' });
PPToast.show({ message: 'เกิดข้อผิดพลาด', variant: 'danger' });
PPToast.show({ message: 'กำลังโหลด...', variant: 'info' });
```

**ใน EJS:**

```ejs
<%- include('../components/toast') %>
```

---

## ตัวอย่างการใช้ร่วมกัน

### หน้ารายการผู้ใช้

```ejs
<%- include('../components/alert', { variant: 'success', message: 'ลบเรียบร้อย' }) %>

<%- include('../components/card', {
  title: 'ผู้ใช้ทั้งหมด',
  actions: '<a href="/users/new" class="btn btn-primary">+ เพิ่มผู้ใช้</a>',
  body: users.length > 0 ? '' : 'empty',
}) %>

<% if (users.length > 0) { %>
  <%- include('../components/table', { columns: userColumns, rows: users }) %>
  <%- include('../components/pagination', { page: 1, totalPages: 10 }) %>
<% } else { %>
  <%- include('../components/empty-state', {
    icon: '👤',
    title: 'ยังไม่มีผู้ใช้',
    action: '<a href="/users/new" class="btn btn-primary">+ เพิ่มผู้ใช้</a>'
  }) %>
<% } %>
```

### หน้าฟอร์ม

```ejs
<%- include('../components/alert', { variant: 'danger', errors: formErrors }) %>

<%- include('../components/card', {
  title: 'แก้ไขผู้ใช้',
  actions: '<a href="/users" class="btn btn-outline">กลับ</a>',
  body: '<form>...</form>'
}) %>
```
