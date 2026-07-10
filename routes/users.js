/**
 * routes/users.js
 * Routes สำหรับจัดการผู้ใช้
 */

const express = require('express');
const router = express.Router();
const { userController } = require('../controllers');
const { requireAuth } = require('../middleware/auth');
const { requirePermission, PERMISSIONS } = require('../config/permissions');

router.get('/', requireAuth, requirePermission(PERMISSIONS.USERS_VIEW), userController.index);
router.get('/new', requireAuth, requirePermission(PERMISSIONS.USERS_CREATE), userController.showCreate);
router.post('/', requireAuth, requirePermission(PERMISSIONS.USERS_CREATE), userController.create);
router.get('/:id/edit', requireAuth, requirePermission(PERMISSIONS.USERS_EDIT), userController.showEdit);
router.post('/:id', requireAuth, requirePermission(PERMISSIONS.USERS_EDIT), userController.update);
router.post('/:id/delete', requireAuth, requirePermission(PERMISSIONS.USERS_DELETE), userController.delete);
router.post('/:id/toggle', requireAuth, requirePermission(PERMISSIONS.USERS_TOGGLE), userController.toggle);
router.get('/:id/password', requireAuth, requirePermission(PERMISSIONS.USERS_CHANGE_PASSWORD), userController.showChangePassword);
router.post('/:id/password', requireAuth, requirePermission(PERMISSIONS.USERS_CHANGE_PASSWORD), userController.changePassword);

module.exports = router;
