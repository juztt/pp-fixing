# BACKUP.md — การสำรองและกู้คืนข้อมูล

---

## ภาพรวม

PP Framework มีระบบ backup/restore สำหรับฐานข้อมูล SQLite

**ที่อยู่:**
- Backup: `services/backupService.js`
- Controller: `controllers/backupController.js`
- Route: `routes/backup.js`
- View: `views/backup/index.ejs`

---

## Backup Database

### วิธีที่ 1: ผ่านหน้าเว็บ

1. เข้าสู่ระบบในฐานะ admin
2. ไปที่ **สำรองข้อมูล** ใน sidebar
3. คลิกปุ่ม **ดาวน์โหลด Backup**
4. เบราว์เซอร์จะดาวน์โหลดไฟล์ `.sqlite`

**URL:** `GET /backup/download`
**Permission:** `backup.download`

---

### วิธีที่ 2: Command Line

```bash
# Copy ไฟล์ database
cp data/database.sqlite "backup-$(date +%Y%m%d).sqlite"

# หรือใช้ sqlite3 CLI
sqlite3 data/database.sqlite ".backup 'backup.db'"
```

---

## Restore Database

### วิธีที่ 1: ผ่านหน้าเว็บ

1. เข้าสู่ระบบในฐานะ admin
2. ไปที่ **สำรองข้อมูล** ใน sidebar
3. เลือกไฟล์ backup (`.sqlite` หรือ `.db`)
4. คลิกปุ่ม **กู้คืน**
5. ระบบจะ redirect ไปหน้า login

**URL:** `POST /backup/restore`
**Permission:** `backup.restore`
**Upload:** multipart/form-data, field name: `database`

**ข้อกำหนดของไฟล์:**
- นามสกุล: `.sqlite` หรือ `.db`
- Format: SQLite 3
- Header ต้องขึ้นต้นด้วย `SQLite format 3`

---

### วิธีที่ 2: Command Line

```bash
# Stop เซิร์ฟเวอร์ก่อน
# Copy ไฟล์ backup ทับ database ปัจจุบัน
cp backup.sqlite data/database.sqlite

# Restart เซิร์ฟเวอร์
npm start
```

---

## Uploads

### วิธี Backup

ไฟล์ที่อัปโหลดอยู่ในโฟลเดอร์ `uploads/`

```bash
# Backup โฟลเดอร์ uploads
tar -czvf uploads-backup.tar.gz uploads/

# หรือ copy เฉพาะไฟล์ที่ต้องการ
cp -r uploads/images/ backup-images/
cp -r uploads/files/ backup-files/
```

### วิธี Restore

```bash
# Restore uploads
tar -xzvf uploads-backup.tar.gz
# หรือ
cp -r backup-images/* uploads/images/
```

**หมายเหตุ:** ใน Docker/Coolify ต้อง mount persistent storage สำหรับ `uploads/`

---

## Logs

### วิธี Backup

Log files อยู่ในโฟลเดอร์ `logs/`

```bash
# Backup logs
tar -czvf logs-backup.tar.gz logs/
```

### วิธี Restore

```bash
# Restore logs
tar -xzvf logs-backup.tar.gz
```

### Auto-cleanup

Logger จะลบ log files ที่เก่ากว่า `LOG_MAX_DAYS` วัน (default: 7) อัตโนมัติเมื่อ start เซิร์ฟเวอร์

---

## Best Practice

### ก่อน Update/Deploy

1. **Backup database** — ดาวน์โหลดผ่านหน้าเว็บ
2. **Backup uploads** — ถ้ามีไฟล์ที่อัปโหลด
3. **จด version ปัจจุบัน** — ดูใน CHANGELOG.md

### การ Backup สม่ำเสมอ

| ความถี่ | วิธี | เก็บไว้ |
|---------|------|---------|
| ทุกวัน | Auto backup ผ่าน cron | 7 วัน |
| ก่อน update | Manual backup | ถาวร |
| หลัง update | Manual backup | ถาวร |

### Cron Job ตัวอย่าง (Linux)

```bash
# Backup ทุกวันเวลา 03:00
0 3 * * * cp /path/to/data/database.sqlite /backup/db-$(date +\%Y\%m\%d).sqlite

# ลบ backup เก่ากว่า 30 วัน
0 4 * * * find /backup -name "db-*.sqlite" -mtime +30 -delete
```

---

## การตรวจสอบว่า Backup ทำงานได้

### ทดสอบ Restore ใน Local

1. Backup database ปัจจุบัน
2. สร้างข้อมูลทดสอบ
3. Restore จาก backup
4. ตรวจสอบว่าข้อมูลกลับมาถูกต้อง

```bash
# 1. Backup
cp data/database.sqlite data/database.sqlite.backup

# 2. เพิ่มข้อมูลทดสอบ
# (ผ่านหน้าเว็บ หรือ sqlite3 CLI)

# 3. Restore
cp data/database.sqlite.backup data/database.sqlite

# 4. Restart เซิร์ฟเวอร์
npm start
```

### ตรวจสอบด้วย sqlite3 CLI

```bash
# เปิด database
sqlite3 data/database.sqlite

# ดูข้อมูล
sqlite> SELECT COUNT(*) FROM users;
sqlite> SELECT * FROM settings;

# ออก
sqlite> .quit
```

---

## กู้คืนจากปัญหา

### ฐานข้อมูลเสียหาย

1. หยุดเซิร์ฟเวอร์
2. หาอาจเป็นไฟล์ backup ล่าสุด
3. Copy backup ทับ database ปัจจุบัน
4. Restart เซิร์ฟเวอร์

```bash
# หยุดเซิร์ฟเวอร์
# ...

# กู้คืน
cp backup-20260709.sqlite data/database.sqlite

# Restart
npm start
```

### ลืมรหัสผ่าน Admin

1. สร้าง backup ก่อน
2. ใช้ bcrypt เพื่อสร้าง password hash ใหม่

```bash
node -e "const bcrypt = require('bcryptjs'); console.log(bcrypt.hashSync('newpassword', 10));"
```

3. เปิด database และอัปเดต password

```bash
sqlite3 data/database.sqlite
sqlite> UPDATE users SET password = '<hash>' WHERE username = 'admin';
sqlite> .quit
```

---

## Storage Requirements

| Item | Size (โดยประมาณ) | ความถี่ |
|------|-------------------|---------|
| Database | 1-100 MB | ทุกวัน |
| Uploads | 10-1000 MB | ตามการใช้ |
| Logs | 1-50 MB/วัน | Auto-cleanup |

---

## สรุป

| รายการ | Backup | Restore |
|--------|--------|---------|
| Database | `/backup/download` | `/backup/restore` (upload) |
| Uploads | Manual (tar/copy) | Manual (tar/copy) |
| Logs | Auto (7 วัน) | — |
| Settings | อยู่ใน database | กู้คืนพร้อม database |
| Users | อยู่ใน database | กู้คืนพร้อม database |
