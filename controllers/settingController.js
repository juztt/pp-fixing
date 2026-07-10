/**
 * controllers/settingController.js
 * หน้าตั้งค่าระบบ — ข้อมูลร้าน + Theme + Primary Color
 *
 * รวมทั้งข้อมูลทั่วไป (ชื่อร้าน, โลโก้) และข้อมูลติดต่อ (เบอร์โทร, ที่อยู่, เลขผู้เสียภาษี, Line@, เวลาทำการ)
 * ข้อมูลติดต่อจะถูกใช้แสดงในใบรับซ่อมและหน้าติดตามงาน
 */

const { settingService } = require('../services');
const { DEFAULT_THEME, DEFAULT_PRIMARY, PRIMARY_COLORS } = require('../config/theme');

/**
 * GET /settings — แสดงหน้าตั้งค่า
 */
exports.index = (req, res, next) => {
  try {
    const settings = settingService.getSettingsObject();
    // ส่ง option ของ theme/primary color ไปให้ view
    res.render('settings/index', {
      title: 'ตั้งค่าร้าน',
      settings,
      primaryColors: PRIMARY_COLORS,
      flash: req.flash || null,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /settings — บันทึกการตั้งค่า
 */
exports.update = (req, res, next) => {
  try {
    const {
      shop_name, logo_url, primary_color, theme,
      shop_phone, shop_address, shop_tax_id, line_official, business_hours, slip_footer,
    } = req.body || {};

    // validate theme
    const validThemes = ['light', 'dark', 'auto'];
    const _theme = validThemes.includes(theme) ? theme : DEFAULT_THEME;
    const validPrimaries = PRIMARY_COLORS.map((p) => p.value);
    const _primary = validPrimaries.includes(primary_color) ? primary_color : DEFAULT_PRIMARY;

    settingService.updateSettings({
      shop_name: (shop_name || '').trim(),
      logo_url: (logo_url || '').trim(),
      primary_color: _primary,
      theme: _theme,
      shop_phone: (shop_phone || '').trim(),
      shop_address: (shop_address || '').trim(),
      shop_tax_id: (shop_tax_id || '').trim(),
      line_official: (line_official || '').trim(),
      business_hours: (business_hours || '').trim(),
      slip_footer: (slip_footer || '').trim(),
    });

    return res.redirect('/settings?saved=1');
  } catch (err) {
    next(err);
  }
};
