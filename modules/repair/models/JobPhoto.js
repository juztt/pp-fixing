/**
 * modules/repair/models/JobPhoto.js
 * Model สำหรับจัดการรูปถ่ายของงานซ่อม (ก่อน/หลังซ่อม)
 */

const dbManager = require('../../../database');

function getDb() {
  return dbManager.getDb();
}

/**
 * ดึงรูปทั้งหมดของงาน
 */
function findByJobId(jobId) {
  return getDb()
    .prepare(`
      SELECT
        job_photos.*,
        users.username AS creator_username,
        users.full_name AS creator_full_name
      FROM job_photos
      LEFT JOIN users ON users.id = job_photos.created_by
      WHERE job_photos.job_id = ?
      ORDER BY job_photos.created_at ASC, job_photos.id ASC
    `)
    .all(jobId);
}

/**
 * ดึงรูปตาม id
 */
function findById(id) {
  return getDb()
    .prepare('SELECT * FROM job_photos WHERE id = ?')
    .get(id);
}

/**
 * เพิ่มรูปใหม่ — คืน id
 */
function create({ jobId, filePath, fileName = null, caption = null, photoType = 'before', createdBy = null }) {
  const result = getDb()
    .prepare(`
      INSERT INTO job_photos (job_id, file_path, file_name, caption, photo_type, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(jobId, filePath, fileName, caption, photoType, createdBy);
  return result.lastInsertRowid;
}

/**
 * ลบรูป
 */
function deleteById(id) {
  return getDb()
    .prepare('DELETE FROM job_photos WHERE id = ?')
    .run(id);
}

/**
 * นับจำนวนรูปของงาน
 */
function countByJobId(jobId) {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS total FROM job_photos WHERE job_id = ?')
    .get(jobId);
  return row.total;
}

module.exports = {
  findByJobId,
  findById,
  create,
  deleteById,
  countByJobId,
};
