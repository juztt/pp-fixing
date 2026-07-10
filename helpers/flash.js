/**
 * helpers/flash.js
 * Flash message — ส่งข้อความแจ้งเตือนผ่าน session/redirect
 *
 * ใช้:
 *   req.flash = setFlash; req.flash('success', 'บันทึกเรียบร้อย');
 *   res.redirect(...);
 *
 * อ่านใน view:
 *   <%- include('../partials/flash') %>
 *   หรือ <%= locals.flash.message %>
 */

/**
 * ตั้ง flash message ใน session
 * type: 'success' | 'error' | 'warning' | 'info'
 */
function setFlash(req, type, message) {
  if (!req.session) return;
  req.session.flash = { type, message, timestamp: Date.now() };
}

/**
 * อ่าน flash message แล้วลบออก
 */
function consumeFlash(req) {
  if (!req.session || !req.session.flash) return null;
  const flash = req.session.flash;
  delete req.session.flash;
  return flash;
}

/**
 * ส่ง flash ผ่าน URL query (fallback ถ้าไม่ใช้ session)
 */
function flashViaRedirect(type, message) {
  return '?' + type + '=' + encodeURIComponent(message);
}

module.exports = {
  setFlash,
  consumeFlash,
  flashViaRedirect,
};
