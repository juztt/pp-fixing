/**
 * routes/backup.js
 * Routes สำหรับ backup/restore
 */

const express = require('express');
const router = express.Router();
const { backupController } = require('../controllers');
const { requireAuth } = require('../middleware/auth');
const { requirePermission, PERMISSIONS } = require('../config/permissions');
const upload = require('../middleware/upload');

router.get('/', requireAuth, requirePermission(PERMISSIONS.BACKUP_VIEW), backupController.index);
router.get('/download', requireAuth, requirePermission(PERMISSIONS.BACKUP_DOWNLOAD), backupController.download);
router.post(
  '/restore',
  requireAuth,
  requirePermission(PERMISSIONS.BACKUP_RESTORE),
  upload.single('database'),
  backupController.restore
);

module.exports = router;
