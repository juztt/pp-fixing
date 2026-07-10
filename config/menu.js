/**
 * config/menu.js
 * Sidebar Menu — กำหนดที่เดียว ใช้ได้ทุกหน้า
 *
 * โครงสร้าง menu item:
 *   {
 *     id: 'unique-id',         // string
 *     title: 'หน้าหลัก',       // ข้อความที่แสดง
 *     icon: 'home',            // key ของ icon (จาก CSS data-icon)
 *     route: '/dashboard',     // URL
 *     permission: 'dashboard.view', // permission key (หรือ null = public ในกลุ่ม authed)
 *     children: [...],         // submenu (optional)
 *     divider: false,          // ใส่เส้นแบ่ง (optional)
 *   }
 *
 * ระบบจะ filter ตาม permission ของ user อัตโนมัติ
 */

const { ROLE_PERMISSIONS } = require('./permissions');

// ดึง menu items จาก modules (lazy — เพื่อหลีกเลี่ยง circular dep)
let _moduleMenuItems = null;
function getModuleMenuItems() {
  if (_moduleMenuItems !== null) return _moduleMenuItems;
  try {
    const moduleLoader = require('../core/moduleLoader');
    _moduleMenuItems = moduleLoader.getModuleMenuItems();
  } catch (e) {
    _moduleMenuItems = [];
  }
  return _moduleMenuItems;
}

/**
 * กำหนดเมนูทั้งหมดที่นี่
 * เมื่อเพิ่ม module ใหม่ เพิ่ม menu item ที่นี่ ไม่ต้องแก้ sidebar
 */
const MENU = [
  {
    id: 'dashboard',
    title: 'หน้าหลัก',
    icon: 'home',
    route: '/dashboard',
    permission: 'dashboard.view',
  },
  {
    id: 'customers',
    title: 'ลูกค้า',
    icon: 'users',
    route: '/repair/customers',
    permission: 'customers.view',
  },
  {
    id: 'divider-1',
    divider: true,
  },
  {
    id: 'settings',
    title: 'ตั้งค่าร้าน',
    icon: 'settings',
    route: '/settings',
    permission: 'settings.view',
  },
  {
    id: 'backup',
    title: 'สำรองข้อมูล',
    icon: 'backup',
    route: '/backup',
    permission: 'backup.view',
  },
];

/**
 * เมนูรวม = MENU หลัก + module menu items
 * ใช้ใน buildSidebarMenu
 */
function getFullMenu() {
  return MENU.concat(getModuleMenuItems());
}

/**
 * กรอง menu ตาม permissions ของ user
 * - role เป็น 'admin' → เห็นทุกเมนู (filter ตาม permission ของ role)
 * - role อื่น → filter ตาม permission ที่ role มี
 */
function filterByRole(menu, role) {
  if (!role) return [];
  const permissions = ROLE_PERMISSIONS[role] || [];
  return menu.filter(function (item) {
    if (item.divider) return true; // เก็บ divider ไว้
    if (!item.permission) return true; // ไม่กำหนด permission = ทุกคนเห็น
    return permissions.includes(item.permission);
  });
}

/**
 * กำหนด active state ตาม current path
 * เช่น /users/123/edit → active = /users
 */
function markActive(menu, currentPath) {
  if (!currentPath) return menu;
  return menu.map(function (item) {
    if (item.divider) return item;
    const isActive = currentPath === item.route ||
      (item.route && item.route !== '/' && currentPath.startsWith(item.route + '/'));
    const out = Object.assign({}, item, { isActive });
    if (item.children && item.children.length > 0) {
      out.children = markActive(item.children, currentPath);
    }
    return out;
  });
}

/**
 * สร้าง breadcrumb จาก menu (ใช้ร่วมกับ URL)
 */
function findMenuItem(menu, route) {
  for (const item of menu) {
    if (item.divider) continue;
    if (item.route === route) return item;
    if (item.children) {
      const found = findMenuItem(item.children, route);
      if (found) return found;
    }
  }
  return null;
}

module.exports = {
  MENU,
  filterByRole,
  markActive,
  findMenuItem,
  getFullMenu,
};
