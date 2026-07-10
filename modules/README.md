# โฟลเดอร์นี้เก็บ Module ที่ติดตั้งเพิ่ม

แต่ละ module มีโครงสร้าง:

```
modules/<name>/
  module.json   # ข้อมูล module (บังคับ)
  routes.js     # Express router
  views/        # EJS views
  public/       # static files
```

ตัวอย่าง `module.json`:
```json
{
  "name": "repair",
  "version": "1.0.0",
  "description": "ระบบซ่อม",
  "author": "PP Team",
  "route": "/repair",
  "enabled": true,
  "menu": {
    "title": "ซ่อม",
    "icon": "wrench",
    "route": "/repair",
    "permission": "repair.view"
  },
  "permissions": ["repair.view", "repair.create", "repair.edit"]
}
```

Framework จะ mount routes + public + views ให้อัตโนมัติ
