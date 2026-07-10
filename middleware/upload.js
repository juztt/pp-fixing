/**
 * middleware/upload.js
 * จัดการ file upload ด้วย multer
 *
 * หมายเหตุ: ต้องติดตั้ง multer
 */

const fs = require('fs');
const path = require('path');
const multer = require('multer');

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// ตรวจสอบว่า folder มีอยู่
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// ตั้งค่า storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // แยก folder ตาม field name
    let sub = UPLOAD_DIR;
    if (file.fieldname === 'image' || file.fieldname === 'logo') {
      sub = path.join(UPLOAD_DIR, 'images');
    } else if (file.fieldname === 'database') {
      sub = path.join(UPLOAD_DIR, 'temp');
    } else if (file.fieldname === 'import') {
      sub = path.join(UPLOAD_DIR, 'temp');
    } else {
      sub = path.join(UPLOAD_DIR, 'files');
    }
    if (!fs.existsSync(sub)) fs.mkdirSync(sub, { recursive: true });
    cb(null, sub);
  },
  filename: function (req, file, cb) {
    // ตั้งชื่อไฟล์: timestamp-random-originalname
    const ts = Date.now();
    const rnd = Math.random().toString(36).slice(2, 8);
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${ts}-${rnd}-${safe}`);
  },
});

// จำกัดประเภทไฟล์
function fileFilter(req, file, cb) {
  if (file.fieldname === 'image' || file.fieldname === 'logo') {
    // รูปภาพ
    if (!/^image\//.test(file.mimetype)) {
      return cb(new Error('ไฟล์ต้องเป็นรูปภาพเท่านั้น'));
    }
  } else if (file.fieldname === 'database') {
    // Database
    if (!/\.(sqlite|db)$/i.test(file.originalname)) {
      return cb(new Error('ไฟล์ต้องเป็น .sqlite หรือ .db'));
    }
  } else if (file.fieldname === 'import') {
    // JSON/CSV
    if (!/\.(json|csv)$/i.test(file.originalname)) {
      return cb(new Error('ไฟล์ต้องเป็น .json หรือ .csv'));
    }
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

module.exports = upload;