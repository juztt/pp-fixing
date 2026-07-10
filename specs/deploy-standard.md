# Deploy Standard

## Build Pack

**Nixpacks** (Coolify / Railway / Render)

## Production Setup

1. **Environment Variables** (อย่างน้อย):
   - `NODE_ENV=production`
   - `SESSION_SECRET=<random-string>`
   - `ADMIN_PASSWORD=<strong-password>`
   - `PORT=3000`

2. **Persistent Storage** ที่ path `/app/data` — เก็บ SQLite database
3. **Persistent Storage** ที่ path `/app/uploads` — เก็บไฟล์อัปโหลด
4. **Persistent Storage** ที่ path `/app/logs` — เก็บ log (optional)

## Coolify

1. Push โค้ดขึ้น GitHub
2. ใน Coolify สร้าง Application:
   - **Build Pack**: Nixpacks
   - **Repository**: <repo-url>
   - **Branch**: main
   - **Port**: 3000
3. ตั้ง Environment Variables
4. ตั้ง Persistent Storage:
   - `/app/data` → bind to volume
5. Deploy

## Health Check

`GET /health` — คืน JSON `{ success: true, message: '...', uptime: ... }`
