/**
 * models/Setting.js
 * query ตาราง settings
 */

const dbManager = require('../database');

function getDb() {
  return dbManager.getDb();
}

// `key` คือ reserved word ใน SQL ต้อง escape ด้วย "key"
const SELECT_ALL = 'SELECT * FROM settings ORDER BY id ASC';
const SELECT_BY_KEY = 'SELECT * FROM settings WHERE "key" = ?';
const UPDATE_BY_KEY = `
  UPDATE settings
  SET value = ?, updated_at = datetime('now')
  WHERE "key" = ?
`;

/**
 * ดึงค่า setting จาก key
 */
function get(key) {
  const row = getDb().prepare(SELECT_BY_KEY).get(key);
  return row || null;
}

/**
 * ดึงค่าทั้งหมด
 */
function getAll() {
  return getDb().prepare(SELECT_ALL).all();
}

/**
 * อัปเดตค่า setting
 */
function set(key, value) {
  getDb().prepare(UPDATE_BY_KEY).run(value, key);
}

/**
 * อัปเดตหลาย key พร้อมกัน
 */
function setMany(data) {
  const stmt = getDb().prepare(UPDATE_BY_KEY);
  const tx = getDb().transaction(() => {
    Object.entries(data).forEach(([key, value]) => {
      stmt.run(String(value), key);
    });
  });
  tx();
}

/**
 * ดึงค่าเป็น object { key: value }
 */
function getAllAsObject() {
  const rows = getAll();
  const obj = {};
  rows.forEach((row) => {
    obj[row.key] = row.value;
  });
  return obj;
}

module.exports = {
  get,
  getAll,
  set,
  setMany,
  getAllAsObject,
};