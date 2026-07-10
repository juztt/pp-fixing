/**
 * routes/logs.js
 * Routes สำหรับดูและจัดการ log
 */

const express = require('express');
const router = express.Router();
const { logController } = require('../controllers');
const { requireAuth } = require('../middleware/auth');
const { requirePermission, PERMISSIONS } = require('../config/permissions');
const upload = require('../middleware/upload');

router.get('/', requireAuth, requirePermission(PERMISSIONS.LOGS_VIEW), logController.index);
router.post('/clear', requireAuth, requirePermission(PERMISSIONS.LOGS_CLEAR), logController.clear);
router.post('/delete', requireAuth, requirePermission(PERMISSIONS.LOGS_DELETE), upload.none(), logController.delete);

module.exports = router;
