# DEPLOY.md — การ Deploy

---

## วิธี Deploy บน Coolify

### ข้อกำหนดเบื้องต้น

- GitHub repository ที่มีโค้ด
- Coolify instance ที่ตั้งค่าแล้ว
- Domain หรือ subdomain สำหรับ app

### ขั้นตอน

#### 1. Push โค้ดขึ้น GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/pp-framework.git
git push -u origin main
```

#### 2. สร้าง Application ใน Coolify

1. ไปที่ Coolify Dashboard
2. คลิก **New Application**
3. ใส่ชื่อ Application เช่น `pp-framework`
4. เลือก **GitHub** เป็น Source
5. เลือก Repository และ Branch (`main`)
6. คลิก **Next**

#### 3. ตั้งค่า Build

1. **Build Pack**: เลือก **Nixpacks**
2. **Start Command**: ปล่อยว่าง (Nixpacks จะตรวจจับอัตโนมัติ)
3. คลิก **Next**

#### 4. ตั้งค่า Port

1. **Port**: `3000`
2. **HTTPS**: เปิด (ถ้าต้องการ)
3. คลิก **Next**

#### 5. ตั้งค่า Environment Variables

คลิก **Add Variable** และเพิ่ม:

| Variable | Value | คำอธิบาย |
|----------|-------|----------|
| `NODE_ENV` | `production` | โหมด production |
| `PORT` | `3000` | Port |
| `SESSION_SECRET` | `<random-32-chars>` | Secret สำหรับ session |
| `ADMIN_PASSWORD` | `<secure-password>` | รหัสผ่าน admin |
| `ADMIN_EMAIL` | `admin@example.com` | อีเมล admin |

**สร้าง SESSION_SECRET:**
```bash
openssl rand -base64 32
```

#### 6. ตั้งค่า Persistent Storage

> **สำคัญ:** ต้องตั้ง persistent storage สำหรับ `data/` directory

1. คลิก **Persistent Storage**
2. คลิก **Add**
3. ใส่ **Path**: `/app/data`
4. ใส่ **Mount Path**: `/app/data`
5. คลิก **Save**

#### 7. Deploy

คลิก **Deploy Now**

Coolify จะ:
1. Clone โค้ดจาก GitHub
2. Build ด้วย Nixpacks
3. สร้าง container
4. Start เซิร์ฟเวอร์

---

## Environment Variables

### ต้องตั้ง

| Variable | Example | คำอธิบาย |
|----------|---------|----------|
| `NODE_ENV` | `production` | โหมด production |
| `PORT` | `3000` | Port ที่เซิร์ฟเวอร์ฟัง |
| `SESSION_SECRET` | `abc123...` | Secret สำหรับ session (32+ chars) |
| `DB_PATH` | `/app/data/database.sqlite` | Path ของ database |

### แนะนำตั้ง

| Variable | Example | คำอธิบาย |
|----------|---------|----------|
| `ADMIN_USERNAME` | `admin` | ชื่อผู้ใช้ admin |
| `ADMIN_PASSWORD` | `<secure>` | รหัสผ่าน admin |
| `ADMIN_EMAIL` | `admin@site.com` | อีเมล admin |
| `ADMIN_FULLNAME` | `ผู้ดูแลระบบ` | ชื่อ admin |

### Optional

| Variable | Default | คำอธิบาย |
|----------|---------|----------|
| `SESSION_MAX_AGE` | `86400000` | Session expiry (1 day in ms) |
| `LOG_LEVEL` | `info` | Log level (debug/info/warn/error) |
| `LOG_MAX_DAYS` | `7` | วันที่เก็บ log |

---

## Nixpacks

PP Framework ใช้ Nixpacks เพื่อ build และ deploy

### Nixpacks Configuration

Nixpacks จะ:
1. ตรวจจับ Node.js จาก `package.json`
2. ติดตั้ง dependencies (`npm install`)
3. Build application

### ถ้า Build ล้มเหลว

ตรวจสอบ:

1. **Node.js version** — ต้อง >= 18.0.0
2. **Dependencies** — ดูว่า dependencies ทั้งหมดถูกต้อง
3. **Build logs** — ดูใน Coolify logs

---

## Database Path

### ใน Production

ต้องใช้ **Persistent Storage** เพื่อเก็บ database

**Docker/Coolify:**
```
/app/data/database.sqlite
```

**Local development:**
```
./data/database.sqlite
```

### ตรวจสอบว่าใช้ถูก path

```js
// config/index.js
const defaults = {
  DB_PATH: path.join(process.cwd(), 'data', 'database.sqlite'),
};
```

ใน Docker container, `process.cwd()` คือ `/app`

---

## SSL/HTTPS

### วิธีที่ 1: Coolify ให้ HTTPS อัตโนมัติ

Coolify สามารถจัดการ SSL ให้:

1. ไปที่ **Domain Settings**
2. เพิ่ม domain เช่น `app.yourdomain.com`
3. เปิด **HTTPS** (Let's Encrypt)
4. Save

### วิธีที่ 2: Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name app.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Update

### วิธีอัปเดต

1. **Push โค้ดใหม่ขึ้น GitHub**
   ```bash
   git add .
   git commit -m "Update: ..."
   git push
   ```

2. **Coolify จะ deploy อัตโนมัติ** (ถ้าเปิด auto-deploy)

   หรือคลิก **Redeploy** ใน Coolify

### ก่อน Update

1. **Backup ฐานข้อมูล** — ไปที่ `/backup` แล้วกดดาวน์โหลด
2. **ตรวจสอบ Changelog** — ดูว่ามี breaking changes หรือไม่
3. **ทดสอบใน local** — รัน `npm run dev` ก่อน

---

## Rollback

### ถ้า deploy ล้มเหลว

1. ไปที่ Coolify
2. เลือก deployment ก่อนหน้า
3. คลิก **Rollback**

---

## Troubleshooting

### App ไม่ start

**ตรวจสอบ:**
1. Logs — ดู error ใน Coolify logs
2. Port — ตรวจสอบว่า port 3000 ไม่ถูกใช้
3. Environment Variables — ตรวจสอบว่าครบ

### Database ไม่ทำงาน

**ตรวจสอบ:**
1. Persistent Storage — ตั้ง `/app/data` แล้วหรือยัง
2. Permissions — container ต้องเขียนได้ใน `/app/data`
3. Path — `DB_PATH` ต้องชี้ไปที่ persistent storage

### Session หมดเร็ว

**ตรวจสอบ:**
1. `SESSION_SECRET` — ต้องมีค่าที่ถูกต้อง
2. `SESSION_MAX_AGE` — ควรเป็น 86400000 (1 วัน)

---

## Best Practices

1. **ใช้ HTTPS เสมอ** — เปิดใน Coolify หรือใช้ reverse proxy
2. **ตั้ง SESSION_SECRET ที่ยาว** — ใช้ `openssl rand -base64 32`
3. **ใช้ Persistent Storage สำหรับ data** — ป้องกันข้อมูลหายเมื่อ restart
4. **Backup ก่อน update** — ทำทุกครั้งก่อน deploy
5. **ดู logs สม่ำเสมอ** — ตรวจจับปัญหาเร็ว
