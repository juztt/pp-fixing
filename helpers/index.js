/**
 * helpers/index.js
 * Helper กลาง — รวม helper ทั้งหมด
 *
 * ใช้ได้จากทุก controller โดย:
 *   const { helpers } = require('../helpers');
 *   helpers.formatDate(...)
 *
 * หรือ destructuring:
 *   const { formatDate, formatNumber, currency } = require('../helpers');
 */

const format = require('./format');
const string = require('./string');
const http = require('./http');
const flash = require('./flash');

module.exports = {
  format,
  string,
  http,
  flash,
  // shorthand:
  ...format,
  ...string,
  ...http,
  ...flash,
};
