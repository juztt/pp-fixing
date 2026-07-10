/**
 * modules/repair/models/JobStatusLog.js
 * Model สำหรับเก็บประวัติการเปลี่ยนสถานะของงานซ่อม
 */

const dbManager = require('../../../database');

function getDb() {
  return dbManager.getDb();
}

/**
 * ดึงประวัติการเปลี่ยนสถานะทั้งหมดของงาน (เรียงตามเวลา ASC — เก่าสุดก่อน)
 */
function findByJobId(jobId) {
  return getDb()
    .prepare(`
      SELECT
        job_status_logs.*,
        users.username AS changed_by_username,
        users.full_name AS changed_by_full_name
      FROM job_status_logs
      LEFT JOIN users ON users.id = job_status_logs.changed_by
      WHERE job_status_logs.job_id = ?
      ORDER BY job_status_logs.changed_at ASC, job_status_logs.id ASC
    `)
    .all(jobId);
}

/**
 * บันทึกการเปลี่ยนสถานะ
 */
function create({ jobId, fromStatus = null, toStatus, note = null, changedBy = null }) {
  const result = getDb()
    .prepare(`
      INSERT INTO job_status_logs (job_id, from_status, to_status, note, changed_by)
      VALUES (?, ?, ?, ?, ?)
    `)
    .run(jobId, fromStatus, toStatus, note, changedBy);
  return result.lastInsertRowid;
}

module.exports = {
  findByJobId,
  create,
};
