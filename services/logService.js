/**
 * services/logService.js
 * อ่านไฟล์ log เพื่อแสดงใน UI
 */

const fs = require('fs');
const path = require('path');
const config = require('../config');

/**
 * ดึงรายชื่อไฟล์ log
 */
function listLogFiles() {
  const dir = path.join(process.cwd(), 'logs');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.log'))
    .sort()
    .reverse();
}

/**
 * อ่านเนื้อหา log
 */
function readLog(filename, { limit = 500, level = '', search = '' } = {}) {
  const filepath = path.join(process.cwd(), 'logs', filename);
  if (!fs.existsSync(filepath)) return [];

  const raw = fs.readFileSync(filepath, 'utf8');
  const lines = raw.split(/\r?\n/).filter(Boolean);

  let filtered = lines.reverse(); // ใหม่สุดก่อน
  if (level) {
    filtered = filtered.filter((l) => l.includes(`[${level.toUpperCase()}]`));
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((l) => l.toLowerCase().includes(q));
  }
  return filtered.slice(0, limit).map(function (line, idx) {
    // parse: [timestamp] [LEVEL] message ...meta
    const match = line.match(/^\[([^\]]+)\]\s+\[([^\]]+)\]\s+(.*)$/);
    if (match) {
      return {
        timestamp: match[1],
        level: match[2],
        message: match[3],
      };
    }
    return { timestamp: '', level: '', message: line };
  });
}

/**
 * ลบไฟล์ log
 */
function deleteLog(filename) {
  const filepath = path.join(process.cwd(), 'logs', filename);
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
    return true;
  }
  return false;
}

/**
 * ลบ log ทั้งหมด
 */
function clearAll() {
  const dir = path.join(process.cwd(), 'logs');
  if (!fs.existsSync(dir)) return 0;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.log'));
  files.forEach((f) => fs.unlinkSync(path.join(dir, f)));
  return files.length;
}

/**
 * ขนาดไฟล์ log (bytes)
 */
function getLogSize(filename) {
  const filepath = path.join(process.cwd(), 'logs', filename);
  if (!fs.existsSync(filepath)) return 0;
  return fs.statSync(filepath).size;
}

module.exports = {
  listLogFiles,
  readLog,
  deleteLog,
  clearAll,
  getLogSize,
};