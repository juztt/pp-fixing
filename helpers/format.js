/**
 * helpers/format.js
 * Helper จัดรูปแบบข้อมูล
 */

/**
 * จัดรูปแบบวันที่
 * @param {Date|string} date
 * @param {string} format - 'short' | 'long' | 'time' | 'datetime' | 'iso'
 * @returns {string}
 */
function formatDate(date, format = 'short') {
  if (!date) return '-';
  const d = (date instanceof Date) ? date : new Date(date);
  if (isNaN(d.getTime())) return '-';

  const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const yyyyTH = yyyy + 543;
  const HH = String(d.getHours()).padStart(2, '0');
  const MM = String(d.getMinutes()).padStart(2, '0');
  const SS = String(d.getSeconds()).padStart(2, '0');

  switch (format) {
    case 'short': return dd + '/' + mm + '/' + yyyy;
    case 'long': return dd + ' ' + months[d.getMonth()] + ' ' + yyyyTH;
    case 'time': return HH + ':' + MM;
    case 'datetime': return dd + '/' + mm + '/' + yyyy + ' ' + HH + ':' + MM;
    case 'iso': return d.toISOString();
    case 'thai': return dd + ' ' + months[d.getMonth()] + ' ' + yyyyTH;
    default: return d.toString();
  }
}

/**
 * จัดรูปแบบตัวเลข
 * @param {number} n
 * @param {number} decimals
 * @returns {string}
 */
function formatNumber(n, decimals = 0) {
  if (n === null || n === undefined || isNaN(n)) return '-';
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * จัดรูปแบบเงิน
 * @param {number} amount
 * @param {string} currency - 'THB' | 'USD' | ...
 * @returns {string}
 */
function currency(amount, currencyCode = 'THB') {
  if (amount === null || amount === undefined || isNaN(amount)) return '-';
  const formatted = Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbols = { THB: '฿', USD: '$', EUR: '€', JPY: '¥' };
  const sym = symbols[currencyCode] || currencyCode;
  return sym + formatted;
}

/**
 * จัดรูปแบบขนาดไฟล์
 */
function formatBytes(bytes, decimals = 1) {
  if (bytes === 0) return '0 B';
  if (!bytes) return '-';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
}

/**
 * แสดงเปอร์เซ็นต์
 */
function formatPercent(n, decimals = 1) {
  if (n === null || n === undefined || isNaN(n)) return '-';
  return Number(n).toFixed(decimals) + '%';
}

module.exports = {
  formatDate,
  formatNumber,
  currency,
  formatBytes,
  formatPercent,
};
