# Coding Standard

## 1. Readable First

- โค้ดต้องอ่านง่าย — ตั้งชื่อให้สื่อความหมาย
- คอมเมนต์ **ภาษาไทย** อธิบาย "ทำไม" ไม่ใช่ "ทำอะไร"
- หลีกเลี่ยง clever one-liner — แยกเป็นหลายบรรทัดดีกว่า

## 2. Small Function

- แต่ละฟังก์ชันทำหน้าที่เดียว (Single Responsibility)
- ฟังก์ชันยาวเกิน 30 บรรทัด → แยก
- ใช้ early return แทน nested if

```js
// ❌ Bad
function doStuff(data) {
  if (data) {
    if (data.name) {
      return data.name;
    } else {
      return null;
    }
  } else {
    return null;
  }
}

// ✅ Good
function getName(data) {
  if (!data || !data.name) return null;
  return data.name;
}
```

## 3. Single Responsibility

- ไฟล์หนึ่งทำหน้าที่เดียว
- Controller ห้ามมี SQL
- Service ห้ามเรียก req/res
- Model ห้ามมี business logic
- View ห้ามมี logic ซับซ้อน — ย้ายไป controller/service

## 4. No Duplicate Code

- ใช้ Component (EJS) แทน HTML ซ้ำ
- ใช้ Helper แทน utility functions ซ้ำ
- ใช้ Standard Response แทน res.json() แบบ ad-hoc
- ใช้ Validation helper แทน validation ซ้ำ

## 5. Production Ready

- ทุก async function มี try/catch หรือ wrapper
- ทุก error ถูก log และส่งไป errorHandler
- ไม่มี console.log (ใช้ logger แทน)
- ไม่มี hardcoded secret
- ไม่มี `console.log(password)` หรือ leak ข้อมูล

## 6. Maintainable

- ตั้งชื่อตัวแปร/ฟังก์ชันให้สื่อความหมาย
- Magic number → constant
- Config → ไฟล์ config
- แยก constant ออกจาก logic

## กฎการตั้งชื่อ

| ประเภท | รูปแบบ | ตัวอย่าง |
|--------|--------|---------|
| ตัวแปร, ฟังก์ชัน | camelCase | `getUserById`, `isActive` |
| คลาส, Model | PascalCase | `User`, `ProductService` |
| ไฟล์ | kebab-case | `user-service.js`, `auth-controller.js` |
| ไฟล์ model | PascalCase หรือ camelCase | `User.js` หรือ `user.js` (เลือกแบบใดแบบหนึ่งและใช้ให้สม่ำเสมอ) |
| ค่าคงที่ | UPPER_SNAKE_CASE | `MAX_LOGIN_ATTEMPTS` |
| ตาราง DB | snake_case (พหูพจน์) | `users`, `products` |
| คอลัมน์ DB | snake_case | `created_at`, `full_name` |
| Route URL | kebab-case | `/api/v1/user-profile` |

## ใช้ Helper แทน inline code

- Validation → `validation.validate()` / `validation.validateField()`
- Response → `response.success()` / `response.error()` / ฯลฯ
- Format → `helpers.formatDate()` / `helpers.currency()`
- Logger → `logger.info()` / `logger.error()` / `logger.login()` / ฯลฯ
