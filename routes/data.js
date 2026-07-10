/**
 * routes/data.js
 * Routes สำหรับ import/export ข้อมูล
 */

const express = require('express');
const router = express.Router();
const { dataController } = require('../controllers');
const { requireAuth } = require('../middleware/auth');
const { requirePermission, PERMISSIONS } = require('../config/permissions');
const upload = require('../middleware/upload');

router.get('/', requireAuth, requirePermission(PERMISSIONS.DATA_VIEW), dataController.index);
router.get('/export/:table', requireAuth, requirePermission(PERMISSIONS.DATA_EXPORT), dataController.exportData);
router.post(
  '/import/:table',
  requireAuth,
  requirePermission(PERMISSIONS.DATA_IMPORT),
  upload.single('import'),
  dataController.importData
);

module.exports = router;
