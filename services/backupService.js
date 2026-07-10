/**
 * services/backupService.js
 * สำรองและกู้คืนฐานข้อมูล
 */

const fs = require('fs');
const path = require('path');
const config = require('../config');
const dbManager = require('../database');
const logger = require('../utils/logger');

const UPLOAD_TEMP = path.join(process.cwd(), 'uploads', 'temp');

if (!fs.existsSync(UPLOAD_TEMP)) {
  fs.mkdirSync(UPLOAD_TEMP, { recursive: true });
}

/**
 * สร้างไฟล์ backup ของฐานข้อมูล
 * คืน path ของไฟล์ backup
 */
function createBackup() {
  const db = dbManager.getDb();
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `backup-${ts}.sqlite`;
  const backupPath = path.join(UPLOAD_TEMP, filename);

  // copy ไฟล์ฐานข้อมูลไปที่ path สำรอง (synchronous, reliable)
  fs.copyFileSync(config.dbPath, backupPath);

  logger.info('สร้างไฟล์ backup', { path: backupPath });
  return { path: backupPath, filename };
}

/**
 * กู้คืนฐานข้อมูลจากไฟล์ backup
 */
function restoreBackup(backupFilePath) {
  if (!fs.existsSync(backupFilePath)) {
    throw new Error('ไม่พบไฟล์ backup');
  }

  // ตรวจสอบว่าเป็นไฟล์ sqlite ที่ถูกต้อง
  const fd = fs.openSync(backupFilePath, 'r');
  const buffer = Buffer.alloc(16);
  fs.readSync(fd, buffer, 0, 16, 0);
  fs.closeSync(fd);

  const header = buffer.toString('utf8');
  if (!header.startsWith('SQLite format 3')) {
    throw new Error('ไฟล์ไม่ใช่ฐานข้อมูล SQLite ที่ถูกต้อง');
  }

  // ปิด DB ปัจจุบันก่อน
  dbManager.close();

  // copy ไฟล์ backup ทับไฟล์ฐานข้อมูลปัจจุบัน
  fs.copyFileSync(backupFilePath, config.dbPath);

  logger.info('กู้คืนฐานข้อมูลสำเร็จ', { from: backupFilePath, to: config.dbPath });
  return { success: true };
}

/**
 * ลบไฟล์ temp
 */
function cleanup(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {
    // ignore
  }
}

module.exports = {
  createBackup,
  restoreBackup,
  cleanup,
  UPLOAD_TEMP,
};