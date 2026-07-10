/**
 * modules/repair/routes.js
 * Routes สำหรับโมดูล repair (PP Fixing)
 *
 * - /repair/jobs/*   → จัดการใบรับซ่อม (auth required)
 * - /repair/customers/* → จัดการลูกค้า (auth required)
 * - /track/:token    → หน้าติดตามงาน (PUBLIC — ไม่ต้อง login)
 *
 * ทุก route ที่ต้องการ auth ใช้:
 *  - requireAuth: ตรวจว่าล็อกอิน
 *  - requirePermission(PERMISSIONS.X): ตรวจสิทธิ์เฉพาะ
 *  - multer middleware สำหรับอัปโหลดรูป
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { requireAuth } = require('../../middleware/auth');
const { requirePermission, PERMISSIONS } = require('../../config/permissions');
const { jobController, customerController } = require('./controllers');

const router = express.Router();

/* ====== ตั้งค่า multer สำหรับอัปโหลดรูป ====== */
const REPAIR_UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(REPAIR_UPLOAD_DIR)) {
  fs.mkdirSync(REPAIR_UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, REPAIR_UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const ts = Date.now();
    const rnd = Math.random().toString(36).slice(2, 8);
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `repair-${ts}-${rnd}-${safe}`);
  },
});

function fileFilter(req, file, cb) {
  if (!/^image\//.test(file.mimetype)) {
    return cb(new Error('ไฟล์ต้องเป็นรูปภาพเท่านั้น'));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
});

/* ====== Jobs Routes ====== */

// หน้าหลัก → redirect ไป jobs
router.get('/', requireAuth, requirePermission(PERMISSIONS.JOBS_VIEW), (req, res) => {
  res.redirect('/repair/jobs');
});

// GET /repair/jobs — รายการ
router.get('/jobs', requireAuth, requirePermission(PERMISSIONS.JOBS_VIEW), jobController.index);
// GET /repair/jobs/new — ฟอร์มใหม่
router.get('/jobs/new', requireAuth, requirePermission(PERMISSIONS.JOBS_CREATE), jobController.showCreate);
// POST /repair/jobs — สร้าง
router.post('/jobs', requireAuth, requirePermission(PERMISSIONS.JOBS_CREATE), jobController.create);

// GET /repair/jobs/:id/slip — ใบรับซ่อม (ก่อน :id เพราะ express match ตามลำดับ)
router.get('/jobs/:id/slip', requireAuth, requirePermission(PERMISSIONS.JOBS_PRINT), jobController.printSlip);

// GET /repair/jobs/:id/edit — ฟอร์มแก้ไข
router.get('/jobs/:id/edit', requireAuth, requirePermission(PERMISSIONS.JOBS_EDIT), jobController.showEdit);
// GET /repair/jobs/:id — รายละเอียด
router.get('/jobs/:id', requireAuth, requirePermission(PERMISSIONS.JOBS_VIEW), jobController.view);
// POST /repair/jobs/:id — อัปเดต
router.post('/jobs/:id', requireAuth, requirePermission(PERMISSIONS.JOBS_EDIT), jobController.update);
// POST /repair/jobs/:id/delete — ลบ
router.post('/jobs/:id/delete', requireAuth, requirePermission(PERMISSIONS.JOBS_DELETE), jobController.delete);
// POST /repair/jobs/:id/status — เปลี่ยนสถานะ
router.post('/jobs/:id/status', requireAuth, requirePermission(PERMISSIONS.JOBS_UPDATE_STATUS), jobController.updateStatus);
// POST /repair/jobs/:id/photos — อัปโหลดรูป
router.post(
  '/jobs/:id/photos',
  requireAuth,
  requirePermission(PERMISSIONS.JOBS_UPLOAD_PHOTO),
  upload.single('photo'),
  jobController.uploadPhoto
);
// POST /repair/jobs/:id/photos/:photoId/delete — ลบรูป
router.post(
  '/jobs/:id/photos/:photoId/delete',
  requireAuth,
  requirePermission(PERMISSIONS.JOBS_UPLOAD_PHOTO),
  jobController.deletePhoto
);

/* ====== Customers Routes ====== */

// GET /repair/customers — รายการ
router.get('/customers', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_VIEW), customerController.index);
// GET /repair/customers/search — ค้นหา
router.get('/customers/search', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_VIEW), customerController.search);
// GET /repair/customers/new — ฟอร์ม
router.get('/customers/new', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_CREATE), customerController.showCreate);
// POST /repair/customers — สร้าง
router.post('/customers', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_CREATE), customerController.create);

// GET /repair/customers/:id/edit — ฟอร์มแก้ไข
router.get('/customers/:id/edit', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_EDIT), customerController.showEdit);
// GET /repair/customers/:id — รายละเอียด
router.get('/customers/:id', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_HISTORY), customerController.view);
// POST /repair/customers/:id — อัปเดต
router.post('/customers/:id', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_EDIT), customerController.update);
// POST /repair/customers/:id/delete — ลบ
router.post('/customers/:id/delete', requireAuth, requirePermission(PERMISSIONS.CUSTOMERS_DELETE), customerController.delete);

module.exports = router;
