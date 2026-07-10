/**
 * services/settingService.js
 * business logic สำหรับ settings
 */

const Setting = require('../models/Setting');

/**
 * ดึงค่า settings ทั้งหมดพร้อม metadata
 */
function getSettings() {
  return Setting.getAll();
}

/**
 * ดึงค่า settings เป็น object สำหรับใช้ใน view
 */
function getSettingsObject() {
  return Setting.getAllAsObject();
}

/**
 * อัปเดตค่า settings
 * data = { key1: value1, key2: value2, ... }
 */
function updateSettings(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('ข้อมูลไม่ถูกต้อง');
  }
  Setting.setMany(data);
  return Setting.getAllAsObject();
}

/**
 * ดึงค่า setting เดียว
 */
function getSetting(key) {
  const row = Setting.get(key);
  return row ? row.value : null;
}

module.exports = {
  getSettings,
  getSettingsObject,
  updateSettings,
  getSetting,
};