# UI Standard

## Thai UI

- UI ทุกหน้าใช้ **ภาษาไทย** (ยกเว้นชื่อเทคนิค เช่น URL, table name)
- ฟอนต์: -apple-system, BlinkMacSystemFont, "Segoe UI", "Sarabun", "Noto Sans Thai"
- ใช้ คำลงท้าย:
  - "ครับ" / "ค่ะ" — ไม่ใช้ ใช้แบบไม่ลงท้าย
  - เช่น "บันทึกเรียบร้อย" ไม่ใช่ "บันทึกเรียบร้อยแล้วครับ"
  - ใช้คำลงท้าย "ได้" / "แล้ว" เป็นหลัก

## Responsive

- **Mobile First** — เขียน CSS เริ่มจาก mobile (base) แล้วค่อยเพิ่ม `@media (min-width: ...)` สำหรับ tablet/desktop
- Breakpoints:
  - Mobile: < 768px (default)
  - Tablet: ≥ 768px
  - Desktop: ≥ 1024px
  - Large desktop: ≥ 1280px

```css
/* Mobile first */
.container { padding: 1rem; }

/* Tablet */
@media (min-width: 768px) {
  .container { padding: 2rem; }
}

/* Desktop */
@media (min-width: 1024px) {
  .container { max-width: 1200px; margin: 0 auto; }
}
```

## Component Usage

ทุกหน้าต้องเรียกใช้ Component แทนการเขียน HTML ซ้ำ

```ejs
<!-- ❌ Bad -->
<button class="btn btn-primary" type="submit">บันทึก</button>

<!-- ✅ Good -->
<%- include('../components/button', { type: 'submit', variant: 'primary', label: 'บันทึก' }) %>
```

## CSS Variables

ใช้ CSS Custom Properties เป็นหลัก:

```css
:root {
  --color-primary: #0ea5e9;
  --color-bg: #f8fafc;
  --color-text: #0f172a;
  --space-4: 1rem;
  --radius-md: 0.5rem;
}

[data-theme="dark"] {
  --color-bg: #0f172a;
  --color-text: #f1f5f9;
}
```

## Class naming

- ใช้ kebab-case: `sidebar-menu-link`, `form-input`, `card-title`
- BEM-like: block__element--modifier (ไม่บังคับเป๊ะ แต่ใช้ชื่อให้สื่อ)

## ห้าม

- ❌ `!important` ถ้าไม่จำเป็นจริงๆ
- ❌ inline style (ใช้ class)
- ❌ jQuery, Bootstrap, Tailwind
- ❌ Webpack/Vite bundle
- ❌ inline event handler ใน HTML (ใช้ addEventListener)
