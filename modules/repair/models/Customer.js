/**
 * modules/repair/models/Customer.js
 * Model สำหรับจัดการข้อมูลลูกค้า (PP Fixing)
 *
 * หมายเหตุ:
 * - ใช้ better-sqlite3 prepared statements (sync API)
 * - ห้ามมี business logic — เป็นแค่ query
 * - ห้ามมีการ throw — ให้ service จัดการ error
 */

const dbManager = require('../../../database');

function getDb() {
  return dbManager.getDb();
}

/**
 * หาลูกค้าจาก id
 */
function findById(id) {
  return getDb()
    .prepare('SELECT * FROM customers WHERE id = ?')
    .get(id);
}

/**
 * หาลูกค้าจากเบอร์โทร (ใช้บ่อยที่สุด)
 */
function findByPhone(phone) {
  if (!phone) return null;
  return getDb()
    .prepare('SELECT * FROM customers WHERE phone = ?')
    .get(phone);
}

/**
 * ค้นหาลูกค้า จากหลายเงื่อนไข
 * filter: { q, limit }
 *  - q: ค้นจากชื่อ หรือ เบอร์โทร
 *  - limit: จำกัดจำนวน (default 50)
 */
function search(filter = {}) {
  const { q = '', limit = 50 } = filter;
  let sql = 'SELECT * FROM customers WHERE 1=1';
  const params = [];

  if (q && String(q).trim()) {
    sql += ' AND (name LIKE ? OR phone LIKE ? OR phone2 LIKE ?)';
    const like = '%' + String(q).trim() + '%';
    params.push(like, like, like);
  }

  sql += ' ORDER BY id DESC LIMIT ?';
  params.push(limit);

  return getDb().prepare(sql).all(...params);
}

/**
 * ดึงลูกค้าทั้งหมด (เรียงตาม id DESC)
 */
function findAll() {
  return getDb()
    .prepare('SELECT * FROM customers ORDER BY id DESC')
    .all();
}

/**
 * นับจำนวนลูกค้าทั้งหมด
 */
function count() {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS total FROM customers')
    .get();
  return row.total;
}

/**
 * สร้างลูกค้าใหม่ — คืน row ที่เพิ่ง insert (พร้อม id)
 */
function create({ name, phone, phone2 = null, lineId = null, email = null, address = null, note = null }) {
  const result = getDb()
    .prepare(`
      INSERT INTO customers (name, phone, phone2, line_id, email, address, note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(name, phone, phone2, lineId, email, address, note);
  return findById(result.lastInsertRowid);
}

/**
 * อัปเดตข้อมูลลูกค้า
 */
function update(id, { name, phone, phone2, lineId, email, address, note }) {
  return getDb()
    .prepare(`
      UPDATE customers
      SET name = ?, phone = ?, phone2 = ?, line_id = ?, email = ?, address = ?, note = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `)
    .run(name, phone, phone2, lineId, email, address, note, id);
}

/**
 * ลบลูกค้า (จะ block ถ้ามีใบรับซ่อมผูกอยู่ — ให้ service ตรวจก่อน)
 */
function deleteById(id) {
  return getDb()
    .prepare('DELETE FROM customers WHERE id = ?')
    .run(id);
}

/**
 * นับจำนวนใบรับซ่อมของลูกค้า (ใช้ในหน้า list เพื่อแสดงประวัติ)
 */
function countJobsByCustomer(customerId) {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS total FROM jobs WHERE customer_id = ?')
    .get(customerId);
  return row.total;
}

module.exports = {
  findById,
  findByPhone,
  search,
  findAll,
  count,
  create,
  update,
  deleteById,
  countJobsByCustomer,
};
