/**
 * core/moduleLoader.js
 * Module Loader — สแกนโฟลเดอร์ modules/ อัตโนมัติ
 *
 * โครงสร้าง module:
 *   modules/
 *     <name>/
 *       module.json        # { name, version, description, author, route }
 *       routes.js          # Express router (optional)
 *       views/             # EJS views ของ module (optional)
 *       public/            # static files ของ module (optional)
 *
 * การทำงาน:
 * 1) สแกน modules/
 * 2) อ่าน module.json ของแต่ละ module
 * 3) mount routes (ถ้ามี)
 * 4) expose public (ถ้ามี)
 * 5) เพิ่มเมนู (ถ้า module.json มี menu)
 *
 * Framework เปิดใช้: app.use('/', moduleLoader.mount(app));
 */

const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const MODULES_DIR = path.join(process.cwd(), 'modules');

/**
 * ตรวจสอบว่าโฟลเดอร์ modules/ มีอยู่ไหม
 */
function ensureModulesDir() {
  if (!fs.existsSync(MODULES_DIR)) {
    fs.mkdirSync(MODULES_DIR, { recursive: true });
    logger.info('สร้างโฟลเดอร์ modules', { path: MODULES_DIR });
  }
}

/**
 * รายชื่อ module ทั้งหมด
 */
function listModules() {
  ensureModulesDir();
  if (!fs.existsSync(MODULES_DIR)) return [];

  return fs.readdirSync(MODULES_DIR)
    .filter(function (name) {
      const fullPath = path.join(MODULES_DIR, name);
      // เฉพาะ directory + มี module.json
      if (!fs.statSync(fullPath).isDirectory()) return false;
      return fs.existsSync(path.join(fullPath, 'module.json'));
    })
    .map(function (name) {
      return loadModule(name);
    })
    .filter(Boolean);
}

/**
 * โหลด module เดียว
 */
function loadModule(name) {
  const moduleDir = path.join(MODULES_DIR, name);
  const manifestPath = path.join(moduleDir, 'module.json');
  if (!fs.existsSync(manifestPath)) return null;

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    logger.error('module.json ผิดพลาด', { module: name, error: err.message });
    return null;
  }

  return {
    name: manifest.name || name,
    version: manifest.version || '0.0.0',
    description: manifest.description || '',
    author: manifest.author || '',
    route: manifest.route || '/' + name,
    permissions: manifest.permissions || [],
    menu: manifest.menu || null, // { title, icon, permission, route } | null
    path: moduleDir,
    enabled: manifest.enabled !== false, // default: true
  };
}

/**
 * Mount ทุก module เข้ากับ Express app
 * - routes: เพิ่มเข้า app
 * - public: serve ผ่าน /modules/<name>
 * - views: เพิ่ม module dir เข้า view engine paths
 */
function mount(app) {
  ensureModulesDir();
  const modules = listModules();
  const loaded = [];

  modules.forEach(function (mod) {
    if (!mod.enabled) {
      logger.info('ข้าม module (disabled)', { name: mod.name });
      return;
    }

    try {
      // 1) Routes
      const routesPath = path.join(mod.path, 'routes.js');
      if (fs.existsSync(routesPath)) {
        const router = require(routesPath);
        const mountPath = mod.route.startsWith('/') ? mod.route : '/' + mod.route;
        app.use(mountPath, router);
        logger.info('โหลด module routes', { name: mod.name, mount: mountPath });
      }

      // 2) Public files
      const publicPath = path.join(mod.path, 'public');
      if (fs.existsSync(publicPath)) {
        const urlPath = '/modules/' + mod.name;
        app.use(urlPath, require('express').static(publicPath));
        logger.info('โหลด module public', { name: mod.name, url: urlPath });
      }

      // 3) Views (EJS)
      const viewsPath = path.join(mod.path, 'views');
      if (fs.existsSync(viewsPath)) {
        // เพิ่ม path เข้า EJS views
        const currentViews = app.get('views');
        const newViews = Array.isArray(currentViews) ? currentViews.concat([viewsPath]) : [currentViews, viewsPath];
        app.set('views', newViews);
        logger.info('โหลด module views', { name: mod.name, path: viewsPath });
      }

      loaded.push(mod);
    } catch (err) {
      logger.error('โหลด module ล้มเหลว', { name: mod.name, error: err.message });
    }
  });

  logger.info('โหลด modules เสร็จสิ้น', { total: loaded.length, names: loaded.map((m) => m.name) });
  return loaded;
}

/**
 * รวม menu items จากทุก module
 * ใช้ใน config/menu.js เพื่อสร้าง sidebar
 */
function getModuleMenuItems() {
  return listModules()
    .filter(function (m) { return m.enabled && m.menu; })
    .map(function (m) {
      return {
        id: 'module-' + m.name,
        title: m.menu.title || m.name,
        icon: m.menu.icon || 'module',
        route: m.menu.route || m.route,
        permission: m.menu.permission || null,
      };
    });
}

module.exports = {
  MODULES_DIR,
  listModules,
  loadModule,
  mount,
  getModuleMenuItems,
  ensureModulesDir,
};
