/**
 * controllers/backupController.js
 * จัดการ backup/restore ฐานข้อมูล
 */

const path = require('path');
const fs = require('fs');
const { backupService } = require('../services');
const config = require('../config');

/**
 * GET /backup — หน้าจัดการ backup
 */
exports.index = (req, res) => {
  return res.render('backup/index', {
    title: 'สำรองและกู้คืนข้อมูล',
    flash: null,
  });
};

/**
 * GET /backup/download — ดาวน์โหลดไฟล์ backup
 */
exports.download = (req, res, next) => {
  try {
    const { path: filePath, filename } = backupService.createBackup();
    // ลบไฟล์หลัง download เสร็จ (ทั้ง success และ error)
    res.on('finish', () => backupService.cleanup(filePath));
    res.on('close', () => backupService.cleanup(filePath));
    res.download(filePath, filename, function (err) {
      if (err && !res.headersSent) next(err);
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /backup/restore — กู้คืนฐานข้อมูล
 */
exports.restore = (req, res, next) => {
  try {
    if (!req.file) {
      return res.redirect('/backup?error=' + encodeURIComponent('กรุณาเลือกไฟล์'));
    }
    const backupPath = req.file.path;
    backupService.restoreBackup(backupPath);
    backupService.cleanup(backupPath);
    // ต้อง restart app หลัง restore — แต่อย่างน้อยก็ redirect กลับ
    return res.redirect('/login?restored=1');
  } catch (err) {
    if (req.file) backupService.cleanup(req.file.path);
    return res.redirect('/backup?error=' + encodeURIComponent(err.message));
  }
};