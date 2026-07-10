/**
 * helpers/string.js
 * Helper จัดการ string
 */

const crypto = require('crypto');

/**
 * สร้าง UUID v4
 */
function uuid() {
  return crypto.randomUUID();
}

/**
 * แปลง string เป็น slug (lowercase, dash-separated)
 * @param {string} str
 * @returns {string}
 */
function slug(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // ลบอักขระพิเศษ
    .replace(/[\s_-]+/g, '-') // แทน space/_ ด้วย -
    .replace(/^-+|-+$/g, ''); // ตัด - หัวท้าย
}

/**
 * ลบ HTML tag และ escape
 */
function sanitize(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Escape HTML (เหมือน sanitize แต่รักษา quote/double-quote ตามสไตล์)
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * ตัดข้อความยาวเกิน
 */
function truncate(str, maxLength = 100, suffix = '...') {
  if (!str) return '';
  str = String(str);
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - suffix.length) + suffix;
}

/**
 * capitalize first letter
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * ตัดช่องว่าง + ลด space ซ้ำ
 */
function normalize(str) {
  if (!str) return '';
  return String(str).replace(/\s+/g, ' ').trim();
}

module.exports = {
  uuid,
  slug,
  sanitize,
  escapeHtml,
  truncate,
  capitalize,
  normalize,
};
