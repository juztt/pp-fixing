/**
 * config/theme.js
 * Theme Engine — รองรับ Light / Dark / Auto + Primary Color
 *
 * ใช้ได้ 2 แบบ:
 * 1) ใน EJS:  <body data-theme="<%= theme %>" style="--color-primary: <%= primaryColor %>">
 * 2) ใน CSS:  เปลี่ยนผ่าน [data-theme="dark"] selector
 *
 * Auto = ใช้ system preference (prefers-color-scheme)
 */

const DEFAULT_THEME = 'light';
const DEFAULT_PRIMARY = '#0ea5e9';
const AUTO_PRIMARY_KEY = 'auto';
const AUTO_VALUE = 'auto';

const THEMES = ['light', 'dark', AUTO_VALUE];
const PRIMARY_COLORS = [
  { value: '#0ea5e9', label: 'ฟ้า (Sky)' },
  { value: '#16a34a', label: 'เขียว (Green)' },
  { value: '#dc2626', label: 'แดง (Red)' },
  { value: '#ea580c', label: 'ส้ม (Orange)' },
  { value: '#7c3aed', label: 'ม่วง (Violet)' },
];

/**
 * แปลง theme + primaryColor เป็น object สำหรับ render
 * ถ้า theme เป็น 'auto' จะตัดสินใจจาก system ใน client
 */
function resolve(theme, primaryColor) {
  const _theme = THEMES.includes(theme) ? theme : DEFAULT_THEME;
  const _primary = PRIMARY_COLORS.find(function (p) { return p.value === primaryColor; })
    ? primaryColor
    : DEFAULT_PRIMARY;

  return {
    theme: _theme,
    primaryColor: _primary,
    isAuto: _theme === AUTO_VALUE,
    // attribute สำหรับ render ที่ <body>
    bodyAttrs: 'data-theme="' + _theme + '" style="--color-primary: ' + _primary + ';"',
    // ถ้า auto ไม่ต้องใส่ data-theme ให้ client ตัดสินใจ
  };
}

/**
 * แปลง theme ของ user ให้เป็น CSS attribute string
 * รองรับ 'auto' — จะละ data-theme ไว้ให้ client script จัดการ
 */
function toBodyAttrs(theme, primaryColor) {
  const r = resolve(theme, primaryColor);
  if (r.isAuto) {
    return 'data-theme-auto="true" style="--color-primary: ' + r.primaryColor + ';"';
  }
  return r.bodyAttrs;
}

/**
 * โหลด theme จาก DB settings (ใช้ใน attachUser middleware)
 * คืน { theme, primaryColor }
 */
function loadFromSettings() {
  try {
    const Setting = require('../models/Setting');
    return {
      theme: Setting.get('theme') ? Setting.get('theme').value : DEFAULT_THEME,
      primaryColor: Setting.get('primary_color') ? Setting.get('primary_color').value : DEFAULT_PRIMARY,
    };
  } catch (e) {
    return { theme: DEFAULT_THEME, primaryColor: DEFAULT_PRIMARY };
  }
}

module.exports = {
  DEFAULT_THEME,
  DEFAULT_PRIMARY,
  AUTO_VALUE,
  THEMES,
  PRIMARY_COLORS,
  resolve,
  toBodyAttrs,
  loadFromSettings,
};
