/**
 * utils/logger.js
 * Logger แยกหมวด — INFO / WARNING / ERROR / SECURITY / LOGIN / DATABASE
 * เก็บใน logs/ แยกตามประเภท พร้อม rotate (เก็บ 7 วัน)
 *
 * หมายเหตุ: ใช้ path คำนวณเอง (ไม่ require config) เพื่อหลีกเลี่ยง circular dependency
 */

const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(process.cwd(), 'logs');
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const MAX_DAYS = parseInt(process.env.LOG_MAX_DAYS || '7', 10);

// หมวดของ log
const CATEGORIES = {
  INFO: 'info',
  WARNING: 'warn',
  ERROR: 'error',
  SECURITY: 'security',
  LOGIN: 'login',
  DATABASE: 'database',
};

// map level → priority
const LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

// map category → level (category 'login' ถือเป็น info level)
const CATEGORY_LEVEL = {
  error: 'error',
  warn: 'warn',
  info: 'info',
  debug: 'debug',
  security: 'info',
  login: 'info',
  database: 'info',
};

const currentLevel = LEVELS[LOG_LEVEL] ?? LEVELS.info;

// ตรวจสอบว่าโฟลเดอร์ logs มีอยู่หรือไม่ ถ้าไม่มีให้สร้าง
function ensureLogDir() {
  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
  } catch (err) {
    console.error('ไม่สามารถสร้างโฟลเดอร์ logs:', err.message);
  }
}

ensureLogDir();

/**
 * จัดรูปแบบข้อความ log
 */
function format(category, message, meta) {
  const timestamp = new Date().toISOString();
  let line = `[${timestamp}] [${category.toUpperCase()}] ${message}`;
  if (meta !== undefined && meta !== null) {
    if (typeof meta === 'object') {
      try {
        line += ' ' + JSON.stringify(meta);
      } catch (e) {
        line += ' ' + String(meta);
      }
    } else {
      line += ' ' + String(meta);
    }
  }
  return line;
}

/**
 * เขียนลงไฟล์ตามหมวด
 */
function writeToFile(category, line) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const filename = `${category}-${today}.log`;
    const filepath = path.join(LOG_DIR, filename);
    fs.appendFileSync(filepath, line + '\n', 'utf8');
  } catch (err) {
    // ignore
  }
}

/**
 * เขียนลงไฟล์รวมทั้งหมด
 */
function writeToCombined(line) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const filepath = path.join(LOG_DIR, `app-${today}.log`);
    fs.appendFileSync(filepath, line + '\n', 'utf8');
  } catch (err) {
    // ignore
  }
}

/**
 * เขียน log
 */
function log(category, message, meta) {
  // category อาจเป็น level เก่า (error/warn/info/debug) หรือ category ใหม่ (security/login/database)
  const level = CATEGORY_LEVEL[category] || category;
  if (LEVELS[level] === undefined) return;
  if (LEVELS[level] > currentLevel) return;

  const line = format(category, message, meta);

  // แสดงผลบน console
  const consoleMethod = category === 'error' ? console.error : (category === 'warn' ? console.warn : console.log);
  consoleMethod(line);

  // เขียนลงไฟล์ตามหมวด
  writeToFile(category, line);

  // เขียนลงไฟล์รวม
  writeToCombined(line);
}

/**
 * ลบ log ไฟล์เก่า (rotate)
 */
function rotate() {
  try {
    if (!fs.existsSync(LOG_DIR)) return 0;
    const files = fs.readdirSync(LOG_DIR);
    const cutoff = Date.now() - MAX_DAYS * 24 * 60 * 60 * 1000;
    let deleted = 0;
    for (const file of files) {
      if (!file.endsWith('.log')) continue;
      const filepath = path.join(LOG_DIR, file);
      const stat = fs.statSync(filepath);
      if (stat.mtime.getTime() < cutoff) {
        fs.unlinkSync(filepath);
        deleted++;
      }
    }
    if (deleted > 0) {
      console.log(`[${new Date().toISOString()}] [INFO] ลบ log ไฟล์เก่า ${deleted} ไฟล์ (เก็บไว้ ${MAX_DAYS} วัน)`);
    }
    return deleted;
  } catch (err) {
    return 0;
  }
}

// ลบ log เก่าทุกครั้งที่ start
rotate();

module.exports = {
  // generic
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),

  // categories
  security: (msg, meta) => log('security', msg, meta),
  login: (msg, meta) => log('login', msg, meta),
  database: (msg, meta) => log('database', msg, meta),

  // helpers
  rotate,
  CATEGORIES,
  LOG_DIR,
};
