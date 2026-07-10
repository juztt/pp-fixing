/**
 * routes/upload.js
 * Routes สำหรับอัปโหลดไฟล์
 */

const express = require('express');
const router = express.Router();
const { uploadController } = require('../controllers');
const { requireAuth } = require('../middleware/auth');
const { requirePermission, PERMISSIONS } = require('../config/permissions');
const upload = require('../middleware/upload');

router.get('/', requireAuth, requirePermission(PERMISSIONS.UPLOAD_VIEW), uploadController.index);
router.post('/image', requireAuth, requirePermission(PERMISSIONS.UPLOAD_FILE), upload.single('image'), uploadController.uploadImage);
router.post('/file', requireAuth, requirePermission(PERMISSIONS.UPLOAD_FILE), upload.single('file'), uploadController.uploadFile);

module.exports = router;
