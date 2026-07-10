/**
 * utils/response.js
 * Standard Response — ใช้ได้ทุก controller
 * รูปแบบ response ทั้งระบบเป็นมาตรฐานเดียวกัน
 *
 * ตัวอย่าง:
 *   const { response } = require('../utils');
 *   return response.success(res, user, 'บันทึกเรียบร้อย');
 *   return response.error(res, 'เกิดข้อผิดพลาด');
 *   return response.notFound(res, 'ไม่พบผู้ใช้');
 *   return response.forbidden(res, 'ไม่มีสิทธิ์');
 */

function json(res, status, body) {
  return res.status(status).json(body);
}

/**
 * 200 — สำเร็จ
 */
function success(res, data = null, message = 'สำเร็จ', status = 200) {
  return json(res, status, { success: true, message, data });
}

/**
 * 400 — ผิดพลาดทั่วไป
 */
function error(res, message = 'เกิดข้อผิดพลาด', status = 400, errors = null) {
  return json(res, status, { success: false, message, errors });
}

/**
 * 422 — validation error
 */
function validation(res, errors, message = 'ข้อมูลไม่ถูกต้อง') {
  return json(res, 422, { success: false, message, errors });
}

/**
 * 404 — ไม่พบ
 */
function notFound(res, message = 'ไม่พบข้อมูลที่ต้องการ') {
  return error(res, message, 404);
}

/**
 * 403 — ไม่มีสิทธิ์
 */
function forbidden(res, message = 'ไม่มีสิทธิ์เข้าถึง') {
  return error(res, message, 403);
}

/**
 * 401 — ไม่ได้ล็อกอิน
 */
function unauthorized(res, message = 'กรุณาเข้าสู่ระบบก่อน') {
  return error(res, message, 401);
}

/**
 * Redirect กลับไปหน้าก่อนหน้า ถ้าไม่มีให้ไปที่ fallback
 */
function redirectBack(req, res, fallback = '/') {
  const referer = req.get('referer') || req.get('referrer');
  if (referer && referer !== req.originalUrl) {
    return res.redirect(referer);
  }
  return res.redirect(fallback);
}

/**
 * แสดงหน้า error page
 */
function renderError(res, status, message, description = '') {
  return res.status(status).render('errors/' + status, {
    title: status + ' - ' + message,
    message,
    description,
  });
}

module.exports = {
  success,
  error,
  validation,
  notFound,
  forbidden,
  unauthorized,
  redirectBack,
  renderError,
  json,
};
