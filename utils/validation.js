/**
 * utils/validation.js
 * Validation Helper กลาง
 *
 * ใช้ได้ 2 แบบ:
 * 1) เช็คทีละ field:
 *    if (!isEmail(email)) errors.push('อีเมลไม่ถูกต้อง');
 *
 * 2) เช็คหลาย field พร้อมกัน:
 *    const v = validate(data, {
 *      username: ['required', { type: 'username' }],
 *      email: ['required', 'email'],
 *      age: ['required', { type: 'number', min: 18, max: 99 }],
 *    });
 *    if (!v.valid) console.log(v.errors);
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,32}$/;
const THAI_REGEX = /^[ก-๙\s]+$/;
const PHONE_REGEX = /^[0-9\-\+\(\)\s]{6,20}$/;
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const URL_REGEX = /^https?:\/\/.+/;

function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  if (Array.isArray(value) && value.length === 0) return true;
  if (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0) return true;
  return false;
}

function isEmail(value) {
  return typeof value === 'string' && EMAIL_REGEX.test(value.trim());
}

function isUsername(value) {
  return typeof value === 'string' && USERNAME_REGEX.test(value);
}

function isPassword(value, minLength = 6) {
  return typeof value === 'string' && value.length >= minLength;
}

function isPhone(value) {
  return typeof value === 'string' && PHONE_REGEX.test(value.trim());
}

function isNumber(value) {
  if (typeof value === 'number') return !isNaN(value);
  if (typeof value === 'string') {
    const n = Number(value);
    return !isNaN(n) && value.trim() !== '';
  }
  return false;
}

function isUrl(value) {
  return typeof value === 'string' && URL_REGEX.test(value.trim());
}

function isHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim());
}

function isThai(value) {
  return typeof value === 'string' && THAI_REGEX.test(value);
}

/**
 * ตรวจสอบค่า unique ใน DB (async — ใช้ model.checkExists)
 * ใช้ผ่าน: { type: 'unique', model: User, field: 'email' }
 */
async function checkUnique(model, field, value) {
  if (!model || !field) return true;
  const existing = model.findByField ? model.findByField(field, value) : null;
  return !existing;
}

// ====== Rule-based validate ======

/**
 * ตรวจสอบค่าเดียวตาม rules
 * @param {*} value
 * @param {Array|String} rules - e.g. ['required', 'email'] หรือ 'required|email'
 * @returns {Array<string>} errors
 */
function validateField(value, rules) {
  if (typeof rules === 'string') rules = rules.split('|').map(function(r) { return r.trim(); });
  if (!Array.isArray(rules)) rules = [rules];

  const errors = [];

  for (const rule of rules) {
    if (rule === 'required' || rule === true) {
      if (isEmpty(value)) {
        errors.push('ต้องระบุ');
        return errors; // ถ้า required fail ไม่ต้องเช็คอื่น
      }
      continue;
    }
    if (rule === 'optional' || rule === false) {
      if (isEmpty(value)) return []; // ข้าม rule อื่น
      continue;
    }

    // rule แบบ object { type, min, max, ... }
    if (typeof rule === 'object' && rule !== null) {
      const r = rule;
      if (isEmpty(value) && !r.required) continue;

      switch (r.type) {
        case 'email':
          if (!isEmail(value)) errors.push('รูปแบบอีเมลไม่ถูกต้อง');
          break;
        case 'username':
          if (!isUsername(value)) errors.push('ต้องเป็น a-z, A-Z, 0-9 หรือ _ ความยาว 3-32 ตัว');
          break;
        case 'password':
          if (!isPassword(value, r.minLength || 6)) errors.push('ต้องมีความยาวอย่างน้อย ' + (r.minLength || 6) + ' ตัวอักษร');
          break;
        case 'phone':
          if (!isPhone(value)) errors.push('รูปแบบเบอร์โทรไม่ถูกต้อง');
          break;
        case 'number':
          if (!isNumber(value)) { errors.push('ต้องเป็นตัวเลข'); break; }
          const n = Number(value);
          if (r.min !== undefined && n < r.min) errors.push('ต้องไม่น้อยกว่า ' + r.min);
          if (r.max !== undefined && n > r.max) errors.push('ต้องไม่มากกว่า ' + r.max);
          break;
        case 'url':
          if (!isUrl(value)) errors.push('รูปแบบ URL ไม่ถูกต้อง');
          break;
        case 'color':
          if (!isHexColor(value)) errors.push('รูปแบบสีไม่ถูกต้อง (ต้องเป็น #RRGGBB)');
          break;
        case 'oneOf':
          if (r.values && !r.values.includes(value)) errors.push('ต้องเป็นหนึ่งใน: ' + r.values.join(', '));
          break;
        case 'min':
          if (typeof value === 'string' && value.length < r.length) errors.push('ต้องมีอย่างน้อย ' + r.length + ' ตัวอักษร');
          if (typeof value === 'number' && value < r.length) errors.push('ต้องไม่น้อยกว่า ' + r.length);
          break;
        case 'max':
          if (typeof value === 'string' && value.length > r.length) errors.push('ต้องไม่เกิน ' + r.length + ' ตัวอักษร');
          if (typeof value === 'number' && value > r.length) errors.push('ต้องไม่มากกว่า ' + r.length);
          break;
        case 'match':
          if (value !== r.value) errors.push(r.message || 'ไม่ตรงกัน');
          break;
      }
      continue;
    }

    // rule แบบ string
    if (rule === 'email') { if (!isEmail(value)) errors.push('รูปแบบอีเมลไม่ถูกต้อง'); continue; }
    if (rule === 'username') { if (!isUsername(value)) errors.push('รูปแบบชื่อผู้ใช้ไม่ถูกต้อง'); continue; }
    if (rule === 'password') { if (!isPassword(value)) errors.push('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); continue; }
    if (rule === 'phone') { if (!isPhone(value)) errors.push('รูปแบบเบอร์โทรไม่ถูกต้อง'); continue; }
    if (rule === 'number') { if (!isNumber(value)) errors.push('ต้องเป็นตัวเลข'); continue; }
    if (rule === 'url') { if (!isUrl(value)) errors.push('รูปแบบ URL ไม่ถูกต้อง'); continue; }
    if (rule === 'thai') { if (!isThai(value)) errors.push('ต้องเป็นตัวอักษรภาษาไทยเท่านั้น'); continue; }
  }

  return errors;
}

/**
 * ตรวจสอบหลาย field พร้อมกัน
 * @param {object} data - { field: value, ... }
 * @param {object} rules - { field: rules, ... }
 * @returns { object: { valid, errors: { field: [msg1, msg2, ...] } } }
 */
function validate(data, rules) {
  const errors = {};
  let valid = true;

  for (const field in rules) {
    const fieldErrors = validateField(data ? data[field] : undefined, rules[field]);
    if (fieldErrors.length > 0) {
      errors[field] = fieldErrors;
      valid = false;
    }
  }

  return { valid, errors };
}

// ====== เก่า (backward compat) ======

function validateLogin(data) {
  const errors = [];
  if (isEmpty(data.username)) {
    errors.push('กรุณากรอกชื่อผู้ใช้');
  } else if (!isUsername(data.username)) {
    errors.push('ชื่อผู้ใช้ต้องเป็น a-z, A-Z, 0-9 หรือ _ ความยาม 3-32 ตัว');
  }
  if (isEmpty(data.password)) {
    errors.push('กรุณากรอกรหัสผ่าน');
  } else if (!isPassword(data.password)) {
    errors.push('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
  }
  return errors;
}

module.exports = {
  // rules
  isEmpty,
  isEmail,
  isUsername,
  isPassword,
  isPhone,
  isNumber,
  isUrl,
  isHexColor,
  isThai,
  checkUnique,
  // validate
  validateField,
  validate,
  validateLogin,
};
