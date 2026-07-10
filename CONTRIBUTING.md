# CONTRIBUTING.md — การมีส่วนร่วมในการพัฒนา

---

## ยินดีต้อนรับ!

ขอบคุณที่สนใจมีส่วนร่วมในการพัฒนา PP Framework!
เอกสารนี้จะอธิบายกฎและแนวทางในการ contribute

---

## กฎพื้นฐาน

### ห้ามทำ

- ❌ ห้ามใช้ React, Vue, Angular, Bootstrap, Tailwind, jQuery, TypeScript
- ❌ ห้ามแก้ไขไฟล์ migration ที่รันไปแล้ว
- ❌ ห้ามลบโค้ดที่ทำงานได้ดีอยู่แล้ว
- ❌ ห้าม commit `node_modules/`, `.env`, `data/*.sqlite`
- ❌ ห้าม hardcode secrets ในโค้ด

### ต้องทำ

- ✅ ใช้ Vanilla JS + CSS เท่านั้น
- ✅ เขียน CSS เริ่มจาก Mobile First
- ✅ ใช้ภาษาไทยใน UI และ comments
- ✅ ทดสอบก่อน commit
- ✅ อัปเดต documentation เมื่อมีการเปลี่ยนแปลง

---

## Coding Style

### การตั้งชื่อ

| ประเภท | รูปแบบ | ตัวอย่าง |
|--------|--------|---------|
| ตัวแปร | camelCase | `getUserById`, `isActive` |
| ฟังก์ชัน | camelCase | `formatDate`, `createUser` |
| ไฟล์ | kebab-case | `user-service.js` |
| คอลัมน์ DB | snake_case | `created_at`, `full_name` |
| Route URL | kebab-case | `/user-profile` |
| CSS class | kebab-case | `.btn-primary` |

### การเขียน JavaScript

```js
// ✅ ดี
const getUserById = (id) => {
  if (!id) return null;
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
};

// ❌ ไม่ดี
function getUserById(id) {
  if (id == null) { return null; }
  else {
    var result = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    return result;
  }
}
```

### การเขียน CSS

```css
/* ✅ ดี — Mobile First */
.button {
  padding: 0.5rem 1rem;
}

@media (min-width: 768px) {
  .button {
    padding: 0.75rem 1.5rem;
  }
}

/* ❌ ไม่ดี — Desktop First */
@media (max-width: 767px) {
  .button {
    padding: 0.5rem 1rem;
  }
}
.button {
  padding: 0.75rem 1.5rem;
}
```

### การเขียน Comments

```js
// ✅ ดี — คอมเมนต์ภาษาไทย
// ดึงข้อมูลผู้ใช้จาก id
function getUserById(id) { ... }

// ❌ ไม่ดี — คอมเมนต์ภาษาอังกฤษทั่วไป
// get user by id
function getUserById(id) { ... }
```

---

## Commit Convention

### รูปแบบ

```
<type>: <หัวข้อ>

<รายละเอียดเพิ่มเติม (ถ้ามี)>
```

### Types

| Type | คำอธิบาย |
|------|----------|
| `feat` | เพิ่ม feature ใหม่ |
| `fix` | แก้ไข bug |
| `docs` | แก้ไข documentation |
| `style` | แก้ไข formatting, whitespace |
| `refactor` | refactor โค้ด |
| `test` | เพิ่ม tests |
| `chore` | maintenance tasks |

### ตัวอย่าง

```bash
# เพิ่ม feature ใหม่
git commit -m "feat: เพิ่มระบบ import/export CSV"

# แก้ไข bug
git commit -m "fix: แก้ไขปัญหา session หายเมื่อ restart"

# แก้ไข documentation
git commit -m "docs: อัปเดต API.md"

# refactor
git commit -m "refactor: ย้าย validation ไป utils/validation.js"
```

---

## Branch Strategy

### Branch Names

```
feature/<feature-name>
fix/<bug-name>
docs/<doc-name>
refactor/<area>
```

### ตัวอย่าง

```bash
# สร้าง branch ใหม่สำหรับ feature
git checkout -b feature/user-avatar

# สร้าง branch สำหรับ fix
git checkout -b fix/session-timeout

# สร้าง branch สำหรับ docs
git checkout -b docs/api-documentation
```

### Workflow

1. **สร้าง branch ใหม่** จาก `main`
2. **ทำการเปลี่ยนแปลง** ใน branch
3. **ทดสอบ** ว่าใช้งานได้
4. **Commit** ด้วย message ที่ชัดเจน
5. **Push** ขึ้น remote
6. **สร้าง Pull Request** เพื่อ merge เข้า `main`

---

## Pull Request Guideline

### ก่อนสร้าง PR

1. **ดึง branch ล่าสุด** จาก `main`
   ```bash
   git pull origin main
   ```

2. **Resolve conflicts** ถ้ามี

3. **ทดสอบ** ว่ารันได้
   ```bash
   npm run dev
   ```

4. **Smoke test** ถ้ามี
   ```bash
   node smoke-test.js
   ```

### เมื่อสร้าง PR

**หัวข้อ:** `[feat/fix/docs] <สรุปการเปลี่ยนแปลง>`

**รายละเอียด PR:**
- อธิบายว่าทำอะไร
- ทำไมต้องทำ
- มีผลกระทบอะไรบ้าง
- ทดสอบอย่างไร

**ตัวอย่าง:**

```markdown
## สรุป
เพิ่มระบบ export CSV สำหรับ users

## เหตุผล
ผู้ใช้ต้องการ export ข้อมูลผู้ใช้เป็น CSV เพื่อใช้ใน Excel

## ผลกระทบ
- เพิ่ม route `/data/export/users`
- เพิ่ม permission `data.export`
- อัปเดต `dataService.js`

## การทดสอบ
- [ ] export JSON ทำงานได้
- [ ] export CSV ทำงานได้
- [ ] permission ทำงานถูกต้อง
```

---

## Testing

### Manual Testing

ก่อน commit ทดสอบ:

1. **รันเซิร์ฟเวอร์**
   ```bash
   npm run dev
   ```

2. **ทดสอบ routes ที่เกี่ยวข้อง**

3. **ทดสอบ smoke test**
   ```bash
   node smoke-test.js
   ```

### Smoke Test

ไฟล์ `smoke-test.js` ทดสอบ routes หลัก:

```bash
node smoke-test.js
```

**ผลลัพธ์ที่คาดหวัง:** ทุก route ควร return status ที่ถูกต้อง

---

## File Organization

### ห้ามเพิ่มไฟล์ในโฟลเดอร์ผิด

| โฟลเดอร์ | เก็บอะไร |
|----------|---------|
| `controllers/` | Controllers เท่านั้น |
| `services/` | Business logic เท่านั้น |
| `models/` | Database queries เท่านั้น |
| `routes/` | Routes เท่านั้น |
| `middleware/` | Middleware เท่านั้น |
| `views/` | EJS templates เท่านั้น |
| `helpers/` | Helper functions เท่านั้น |
| `utils/` | Utility functions เท่านั้น |

---

## Documentation

### อัปเดตเมื่อไหร่

| การเปลี่ยนแปลง | Documentation ที่ต้องอัปเดต |
|----------------|------------------------------|
| เพิ่ม feature ใหม่ | `API.md`, `ROUTES.md` |
| เพิ่ม component | `COMPONENTS.md` |
| เพิ่ม permission | `PERMISSIONS.md` |
| เปลี่ยน database | `DATABASE.md` |
| เปลี่ยน config | `PROJECT.md` |
| ทุกการเปลี่ยนแปลง | `CHANGELOG.md` |

---

## Questions?

ถามได้ที่:
- GitHub Issues
- Discussion

---

**ขอบคุณที่มีส่วนร่วม! 🎉**
