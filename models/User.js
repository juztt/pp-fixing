/**
 * models/User.js
 * จัดการ query ตาราง users
 */

const dbManager = require('../database');

function getDb() {
  return dbManager.getDb();
}

/**
 * หา user จาก id
 */
function findById(id) {
  return getDb()
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(id);
}

/**
 * หา user จาก username
 */
function findByUsername(username) {
  return getDb()
    .prepare('SELECT * FROM users WHERE username = ?')
    .get(username);
}

/**
 * หา user จาก email
 */
function findByEmail(email) {
  if (!email) return null;
  return getDb()
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(email);
}

/**
 * ดึงข้อมูลผู้ใช้ทั้งหมด (ไม่รวม password)
 */
function findAll() {
  return getDb()
    .prepare('SELECT id, username, full_name, email, role, is_active, last_login_at, created_at, updated_at FROM users ORDER BY id ASC')
    .all();
}

/**
 * นับจำนวนผู้ใช้ทั้งหมด
 */
function count() {
  const row = getDb()
    .prepare('SELECT COUNT(*) as total FROM users')
    .get();
  return row.total;
}

/**
 * อัปเดตเวลา login ล่าสุด
 */
function updateLastLogin(id) {
  return getDb()
    .prepare(`UPDATE users SET last_login_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`)
    .run(id);
}

/**
 * สร้าง user ใหม่ (password ต้อง hash มาแล้ว)
 */
function create({ username, password, fullName = null, email = null, role = 'user', isActive = 1 }) {
  const result = getDb()
    .prepare(`
      INSERT INTO users (username, password, full_name, email, role, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(username, password, fullName, email, role, isActive);
  return findById(result.lastInsertRowid);
}

/**
 * อัปเดตข้อมูลผู้ใช้ (ไม่รวม password)
 */
function update(id, { fullName, email, role, isActive }) {
  return getDb()
    .prepare(`
      UPDATE users
      SET full_name = ?, email = ?, role = ?, is_active = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `)
    .run(fullName, email, role, isActive ? 1 : 0, id);
}

/**
 * อัปเดตรหัสผ่าน (password ต้อง hash มาแล้ว)
 */
function updatePassword(id, hashedPassword) {
  return getDb()
    .prepare(`UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(hashedPassword, id);
}

/**
 * ลบผู้ใช้
 */
function deleteById(id) {
  return getDb()
    .prepare('DELETE FROM users WHERE id = ?')
    .run(id);
}

/**
 * ค้นหา/กรองผู้ใช้
 */
function search({ q = '', role = '', status = '' } = {}) {
  let sql = 'SELECT id, username, full_name, email, role, is_active, last_login_at, created_at, updated_at FROM users WHERE 1=1';
  const params = [];

  if (q && q.trim()) {
    sql += ' AND (username LIKE ? OR full_name LIKE ? OR email LIKE ?)';
    const like = '%' + q.trim() + '%';
    params.push(like, like, like);
  }
  if (role) {
    sql += ' AND role = ?';
    params.push(role);
  }
  if (status === 'active') {
    sql += ' AND is_active = 1';
  } else if (status === 'inactive') {
    sql += ' AND is_active = 0';
  }
  sql += ' ORDER BY id ASC';

  return getDb().prepare(sql).all(...params);
}

module.exports = {
  findById,
  findByUsername,
  findByEmail,
  findAll,
  count,
  search,
  updateLastLogin,
  create,
  update,
  updatePassword,
  deleteById,
};