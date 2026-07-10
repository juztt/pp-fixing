/**
 * modules/repair/models/JobStatus.js
 * Model สำหรับจัดการสถานะงานซ่อม (PP Fixing)
 *
 * ตาราง job_statuses เก็บสถานะทั้งหมดที่ใช้ในระบบ เช่น
 * received / diagnosing / waiting_parts / repairing / ready / delivered / cancelled
 */

const dbManager = require('../../../database');

function getDb() {
  return dbManager.getDb();
}

/**
 * ดึงสถานะตาม code (เช่น 'received')
 * ใช้บ่อยใน view (แสดง label/color ของสถานะ)
 */
function findByCode(code) {
  if (!code) return null;
  return getDb()
    .prepare('SELECT * FROM job_statuses WHERE code = ?')
    .get(code);
}

/**
 * ดึงสถานะตาม id
 */
function findById(id) {
  return getDb()
    .prepare('SELECT * FROM job_statuses WHERE id = ?')
    .get(id);
}

/**
 * ดึงสถานะทั้งหมด (รวม inactive)
 */
function findAll() {
  return getDb()
    .prepare('SELECT * FROM job_statuses ORDER BY sort ASC, id ASC')
    .all();
}

/**
 * ดึงเฉพาะสถานะที่ active อยู่ (สำหรับ dropdown/filters)
 */
function findActive() {
  return getDb()
    .prepare('SELECT * FROM job_statuses WHERE is_active = 1 ORDER BY sort ASC, id ASC')
    .all();
}

module.exports = {
  findByCode,
  findById,
  findAll,
  findActive,
};
