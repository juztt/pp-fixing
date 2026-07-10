/**
 * middleware/auth.js
 * ตรวจสอบว่าผู้ใช้ล็อกอินอยู่หรือไม่ + แนบข้อมูลพื้นฐานให้ทุก view
 */

const config = require('../config');
const menu = require('../config/menu');
const theme = require('../config/theme');

/**
 * ตรวจสอบว่าล็อกอินแล้ว ถ้าไม่ใช่ให้ redirect ไปหน้า login
 * ใช้กับ route ที่ต้องการ authentication
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }

  // ถ้าเป็น API request (รับ JSON) → ส่ง 401 JSON
  if (req.accepts(['html', 'json']) === 'json' || req.path.startsWith('/api/')) {
    return res.status(401).json({
      success: false,
      message: 'กรุณาเข้าสู่ระบบก่อน',
    });
  }

  // ถ้าเป็นหน้าเว็บ → redirect ไป login
  return res.redirect('/login');
}

/**
 * ตรวจสอบว่ายังไม่ได้ล็อกอิน
 * ใช้กับหน้า login/register — ถ้าล็อกอินแล้วให้ redirect ไป dashboard
 */
function requireGuest(req, res, next) {
  if (req.session && req.session.user) {
    return res.redirect('/dashboard');
  }
  return next();
}

/**
 * ตรวจสอบ role (ตัวอย่าง)
 * ใช้: requireRole('admin')
 */
function requireRole(...allowedRoles) {
  return function (req, res, next) {
    if (!req.session || !req.session.user) {
      return res.redirect('/login');
    }
    const userRole = req.session.user.role;
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).render('errors/403', {
        title: '403 - ไม่มีสิทธิ์เข้าถึง',
        message: 'ไม่มีสิทธิ์เข้าถึงหน้านี้',
        description: 'หน้านี้สงวนไว้สำหรับผู้ใช้ที่มีสิทธิ์เท่านั้น',
      });
    }
    return next();
  };
}

/**
 * รายการเมนูใน sidebar — สร้างจาก config/menu.js
 * กรองตาม permission ของ role อัตโนมัติ
 */
function buildSidebarMenu(currentPath, role) {
  // กรองตาม role → permission (รวม menu จาก modules)
  const filtered = menu.filterByRole(menu.getFullMenu(), role);
  // กำหนด active state
  return menu.markActive(filtered, currentPath);
}

/**
 * สร้าง breadcrumb อัตโนมัติจาก URL
 * เช่น /users/123/edit → หน้าหลัก > ผู้ใช้ > 123 > แก้ไข
 */
function buildBreadcrumb(currentPath) {
  if (!currentPath || currentPath === '/') return [];

  // mapping path → label (ไทย)
  const labelMap = {
    dashboard: 'แดชบอร์ด',
    users: 'ผู้ใช้',
    settings: 'ตั้งค่า',
    backup: 'สำรองข้อมูล',
    data: 'นำเข้า/ส่งออก',
    upload: 'อัปโหลด',
    logs: 'Log',
    profile: 'โปรไฟล์',
    password: 'รหัสผ่าน',
    edit: 'แก้ไข',
    create: 'เพิ่มใหม่',
    new: 'เพิ่มใหม่',
    download: 'ดาวน์โหลด',
    restore: 'กู้คืน',
    export: 'ส่งออก',
    import: 'นำเข้า',
    clear: 'ลบ',
    delete: 'ลบ',
    toggle: 'สลับสถานะ',
    image: 'รูปภาพ',
    file: 'ไฟล์',
    // Repair module — เพิ่มเพื่อให้ breadcrumb อ่านง่าย
    repair: 'งานซ่อม',
    jobs: 'ใบรับซ่อม',
    customers: 'ลูกค้า',
    track: 'ติดตามงาน',
    photos: 'รูปภาพ',
    status: 'สถานะ',
    slip: 'ใบรับซ่อม',
    history: 'ประวัติ',
  };

  const segments = currentPath.split('/').filter(Boolean);
  const crumbs = [{ label: 'หน้าหลัก', url: '/dashboard' }];

  let acc = '';
  segments.forEach((seg, index) => {
    acc += '/' + seg;
    const isLast = index === segments.length - 1;

    // ถ้าเป็นตัวเลข (id) ให้แสดงเป็น "id: 123"
    let label;
    if (/^\d+$/.test(seg)) {
      label = '#' + seg;
    } else if (labelMap[seg]) {
      label = labelMap[seg];
    } else {
      // capitalize
      label = seg.charAt(0).toUpperCase() + seg.slice(1);
    }

    crumbs.push({
      label,
      url: isLast ? null : acc,
      isLast,
    });
  });

  return crumbs;
}

/**
 * แนบข้อมูลพื้นฐานไปกับ res.locals (ใช้ในทุกหน้าผ่าน middleware)
 * - currentUser
 * - appName
 * - currentYear
 * - sidebarMenu
 * - breadcrumb
 * - currentPath
 */
function attachUser(req, res, next) {
  const user = (req.session && req.session.user) || null;
  const currentPath = req.path;

  // ดึง theme + primaryColor + shop info จาก settings (lazy load เพื่อหลีกเลี่ยง circular dep)
  const themeData = theme.loadFromSettings();

  // ดึงข้อมูลร้านจาก settings (appName อิงตาม shop_name ถ้ามี)
  let shopName = 'PP Fixing';
  try {
    const Setting = require('../models/Setting');
    const shopRow = Setting.get('shop_name');
    if (shopRow && shopRow.value && String(shopRow.value).trim()) {
      shopName = String(shopRow.value).trim();
    }
  } catch (e) {
    // ใช้ default
  }

  res.locals.currentUser = user;
  res.locals.appName = shopName;
  res.locals.currentYear = new Date().getFullYear();
  res.locals.currentPath = currentPath;
  res.locals.theme = themeData.theme;
  res.locals.primaryColor = themeData.primaryColor;
  res.locals.sidebarMenu = user ? buildSidebarMenu(currentPath, user.role) : [];
  res.locals.breadcrumb = user ? buildBreadcrumb(currentPath) : [];

  next();
}

module.exports = {
  requireAuth,
  requireGuest,
  requireRole,
  attachUser,
  buildSidebarMenu,
  buildBreadcrumb,
};