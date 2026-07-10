/**
 * routes/index.js
 * รวม routes ทั้งหมด
 *
 * หมายเหตุ:
 * - requireAuth: ตรวจว่าล็อกอิน
 * - requirePermission: ตรวจว่ามี permission เฉพาะ
 *   ใช้แทน requireRole แบบเก่า (แต่เก็บไว้เพื่อ backward compat)
 */

const express = require('express');
const router = express.Router();

const {
  homeController,
  authController,
  dashboardController,
  settingController,
  userController,
  backupController,
  dataController,
  uploadController,
  logController,
} = require('../controllers');
const { requireAuth, requireGuest, requireRole } = require('../middleware/auth');
const { requirePermission, PERMISSIONS } = require('../config/permissions');
const upload = require('../middleware/upload');

// Track controller (จากโมดูล repair) — หน้าติดตามงานสำหรับลูกค้า (public)
const { trackController } = require('../modules/repair/controllers');

// หน้าแรก
router.get('/', homeController.index);

// Authentication
router.get('/login', requireGuest, authController.showLogin);
router.post('/login', requireGuest, authController.login);
router.post('/logout', authController.logout);
router.get('/logout', authController.logout);

// Dashboard
router.get('/dashboard', requireAuth, requirePermission(PERMISSIONS.DASHBOARD_VIEW), dashboardController.index);

// Settings
router.get('/settings', requireAuth, requirePermission(PERMISSIONS.SETTINGS_VIEW), settingController.index);
router.post('/settings', requireAuth, requirePermission(PERMISSIONS.SETTINGS_UPDATE), settingController.update);

// Users (admin)
const users = require('./users');
router.use('/users', users);

// Backup / Restore
const backup = require('./backup');
router.use('/backup', backup);

// Import / Export
const data = require('./data');
router.use('/data', data);

// Upload
const uploadRoute = require('./upload');
router.use('/upload', uploadRoute);

// Logs
const logs = require('./logs');
router.use('/logs', logs);

// Track (public — ลูกค้าดูสถานะงานผ่านลิงก์ที่ได้รับ โดยไม่ต้องล็อกอิน)
router.get('/track/:token', trackController.view);

module.exports = router;
