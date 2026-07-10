/**
 * modules/repair/models/Job.js
 * Model สำหรับจัดการใบรับซ่อม (หัวใจของ PP Fixing)
 */

const dbManager = require('../../../database');

function getDb() {
  return dbManager.getDb();
}

/**
 * หาใบรับซ่อมจาก id พร้อมข้อมูลลูกค้าและสถานะ (JOIN)
 */
function findById(id) {
  return getDb()
    .prepare(`
      SELECT
        jobs.*,
        customers.name AS customer_name,
        customers.phone AS customer_phone,
        customers.phone2 AS customer_phone2,
        customers.line_id AS customer_line_id,
        job_statuses.label AS status_label,
        job_statuses.color AS status_color,
        job_statuses.is_terminal AS status_is_terminal,
        users.username AS creator_username,
        users.full_name AS creator_full_name
      FROM jobs
      LEFT JOIN customers ON customers.id = jobs.customer_id
      LEFT JOIN job_statuses ON job_statuses.code = jobs.status_code
      LEFT JOIN users ON users.id = jobs.created_by
      WHERE jobs.id = ?
    `)
    .get(id);
}

/**
 * หาใบรับซ่อมจาก track_token (สำหรับหน้า public ติดตามงาน)
 */
function findByTrackToken(token) {
  if (!token) return null;
  return getDb()
    .prepare(`
      SELECT
        jobs.*,
        customers.name AS customer_name,
        customers.phone AS customer_phone,
        job_statuses.label AS status_label,
        job_statuses.color AS status_color
      FROM jobs
      LEFT JOIN customers ON customers.id = jobs.customer_id
      LEFT JOIN job_statuses ON job_statuses.code = jobs.status_code
      WHERE jobs.track_token = ?
    `)
    .get(token);
}

/**
 * หาใบรับซ่อมจาก job_no
 */
function findByJobNo(jobNo) {
  if (!jobNo) return null;
  return getDb()
    .prepare('SELECT * FROM jobs WHERE job_no = ?')
    .get(jobNo);
}

/**
 * ค้นหา / Filter ใบรับซ่อม (ใช้ในหน้า list)
 * filter: { q, status, customerId, dateFrom, dateTo }
 *  - q: ค้นจาก job_no / brand / model / imei / customer name
 *  - status: filter ตาม status_code
 *  - customerId: filter ตามลูกค้า
 *  - dateFrom/dateTo: filter ตามวันที่รับ (received_at)
 */
function search(filter = {}) {
  const { q = '', status = '', customerId = '', dateFrom = '', dateTo = '' } = filter;
  let sql = `
    SELECT
      jobs.id, jobs.job_no, jobs.brand, jobs.model, jobs.imei,
      jobs.status_code, jobs.received_at, jobs.promised_at,
      jobs.estimated_price, jobs.final_price,
      customers.name AS customer_name, customers.phone AS customer_phone,
      job_statuses.label AS status_label, job_statuses.color AS status_color
    FROM jobs
    LEFT JOIN customers ON customers.id = jobs.customer_id
    LEFT JOIN job_statuses ON job_statuses.code = jobs.status_code
    WHERE 1=1
  `;
  const params = [];

  if (q && String(q).trim()) {
    sql += ' AND (jobs.job_no LIKE ? OR jobs.brand LIKE ? OR jobs.model LIKE ? OR jobs.imei LIKE ? OR customers.name LIKE ? OR customers.phone LIKE ?)';
    const like = '%' + String(q).trim() + '%';
    params.push(like, like, like, like, like, like);
  }
  if (status) {
    sql += ' AND jobs.status_code = ?';
    params.push(status);
  }
  if (customerId) {
    sql += ' AND jobs.customer_id = ?';
    params.push(customerId);
  }
  if (dateFrom) {
    sql += ' AND date(jobs.received_at) >= date(?)';
    params.push(dateFrom);
  }
  if (dateTo) {
    sql += ' AND date(jobs.received_at) <= date(?)';
    params.push(dateTo);
  }

  sql += ' ORDER BY jobs.received_at DESC, jobs.id DESC LIMIT 500';

  return getDb().prepare(sql).all(...params);
}

/**
 * ดึงใบรับซ่อมทั้งหมดของลูกค้า (ใช้ในหน้า customer view)
 */
function findByCustomerId(customerId) {
  return getDb()
    .prepare(`
      SELECT
        jobs.id, jobs.job_no, jobs.brand, jobs.model, jobs.imei,
        jobs.status_code, jobs.received_at, jobs.promised_at,
        jobs.estimated_price, jobs.final_price,
        job_statuses.label AS status_label, job_statuses.color AS status_color
      FROM jobs
      LEFT JOIN job_statuses ON job_statuses.code = jobs.status_code
      WHERE jobs.customer_id = ?
      ORDER BY jobs.received_at DESC, jobs.id DESC
    `)
    .all(customerId);
}

/**
 * ค้นหาจาก IMEI (ใช้ค้นประวัติการซ่อมของเครื่อง)
 */
function findByImei(imei) {
  if (!imei) return [];
  return getDb()
    .prepare(`
      SELECT
        jobs.id, jobs.job_no, jobs.brand, jobs.model, jobs.imei,
        jobs.status_code, jobs.received_at,
        customers.name AS customer_name, customers.phone AS customer_phone,
        job_statuses.label AS status_label, job_statuses.color AS status_color
      FROM jobs
      LEFT JOIN customers ON customers.id = jobs.customer_id
      LEFT JOIN job_statuses ON job_statuses.code = jobs.status_code
      WHERE jobs.imei = ?
      ORDER BY jobs.received_at DESC
    `)
    .all(imei);
}

/**
 * นับจำนวนใบรับซ่อม ตามสถานะ (ใช้ทำ dashboard mini)
 */
function countByStatus() {
  return getDb()
    .prepare(`
      SELECT status_code, COUNT(*) AS total
      FROM jobs
      GROUP BY status_code
    `)
    .all();
}

/**
 * สร้าง job_no แบบ running number (เช่น "R2026-0001")
 * ดึงจากปีปัจจุบัน (พ.ศ.) แล้วนับต่อ
 */
function generateJobNo() {
  const year = new Date().getFullYear();
  // หาเลขล่าสุดของปีนี้
  const prefix = 'R' + year + '-';
  const row = getDb()
    .prepare(`SELECT job_no FROM jobs WHERE job_no LIKE ? ORDER BY id DESC LIMIT 1`)
    .get(prefix + '%');
  let next = 1;
  if (row && row.job_no) {
    const m = String(row.job_no).match(/R\d{4}-(\d+)/);
    if (m) next = parseInt(m[1], 10) + 1;
  }
  return prefix + String(next).padStart(4, '0');
}

/**
 * สร้าง track_token แบบสุ่ม (URL-safe)
 */
function generateTrackToken() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 16; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

/**
 * สร้างใบรับซ่อมใหม่ — คืน id (auto-gen job_no + track_token)
 */
function create(data) {
  const jobNo = generateJobNo();
  const trackToken = data.trackToken || generateTrackToken();
  const result = getDb()
    .prepare(`
      INSERT INTO jobs (
        job_no, customer_id, brand, model, imei, color, device_password,
        problem, accessories, estimated_price, final_price, status_code,
        received_at, promised_at, technician, track_token, note, created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      jobNo,
      data.customerId,
      data.brand || null,
      data.model || null,
      data.imei || null,
      data.color || null,
      data.devicePassword || null,
      data.problem,
      data.accessories || null,
      data.estimatedPrice || 0,
      data.finalPrice || 0,
      data.statusCode || 'received',
      data.receivedAt || new Date().toISOString(),
      data.promisedAt || null,
      data.technician || null,
      trackToken,
      data.note || null,
      data.createdBy || null
    );
  return findById(result.lastInsertRowid);
}

/**
 * อัปเดตข้อมูลทั่วไป (ไม่รวม status_code)
 */
function update(id, data) {
  return getDb()
    .prepare(`
      UPDATE jobs
      SET customer_id = ?, brand = ?, model = ?, imei = ?, color = ?,
          device_password = ?, problem = ?, accessories = ?,
          estimated_price = ?, final_price = ?,
          promised_at = ?, technician = ?, note = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `)
    .run(
      data.customerId,
      data.brand || null,
      data.model || null,
      data.imei || null,
      data.color || null,
      data.devicePassword || null,
      data.problem,
      data.accessories || null,
      data.estimatedPrice || 0,
      data.finalPrice || 0,
      data.promisedAt || null,
      data.technician || null,
      data.note || null,
      id
    );
}

/**
 * เปลี่ยนสถานะ (พร้อม stamp เวลาให้เหมาะสม)
 */
function updateStatus(id, statusCode, userId) {
  const now = new Date().toISOString();
  const completedAt = (statusCode === 'ready' || statusCode === 'delivered') ? now : null;
  const deliveredAt = (statusCode === 'delivered') ? now : null;
  return getDb()
    .prepare(`
      UPDATE jobs
      SET status_code = ?, completed_at = COALESCE(completed_at, ?), delivered_at = COALESCE(?, delivered_at),
          updated_at = datetime('now')
      WHERE id = ?
    `)
    .run(statusCode, completedAt, deliveredAt, id);
}

/**
 * ลบใบรับซ่อม
 */
function deleteById(id) {
  return getDb()
    .prepare('DELETE FROM jobs WHERE id = ?')
    .run(id);
}

module.exports = {
  findById,
  findByTrackToken,
  findByJobNo,
  search,
  findByCustomerId,
  findByImei,
  countByStatus,
  generateJobNo,
  generateTrackToken,
  create,
  update,
  updateStatus,
  deleteById,
};
