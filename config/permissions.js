/**
 * config/permissions.js
 * Permission System — hard-code ไว้ที่เดียว
 *
 * โครงสร้าง:
 *   - PERMISSIONS: รายการ permission key ทั้งหมด
 *   - ROLE_PERMISSIONS: map role → array of permissions
 *   - requirePermission(perm) middleware factory
 */

const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: 'dashboard.view',

  // Users
  USERS_VIEW: 'users.view',
  USERS_CREATE: 'users.create',
  USERS_EDIT: 'users.edit',
  USERS_DELETE: 'users.delete',
  USERS_TOGGLE: 'users.toggle',
  USERS_CHANGE_PASSWORD: 'users.change_password',

  // Settings
  SETTINGS_VIEW: 'settings.view',
  SETTINGS_UPDATE: 'settings.update',

  // Backup
  BACKUP_VIEW: 'backup.view',
  BACKUP_DOWNLOAD: 'backup.download',
  BACKUP_RESTORE: 'backup.restore',

  // Data (import/export)
  DATA_VIEW: 'data.view',
  DATA_EXPORT: 'data.export',
  DATA_IMPORT: 'data.import',

  // Upload
  UPLOAD_VIEW: 'upload.view',
  UPLOAD_FILE: 'upload.file',

  // Logs
  LOGS_VIEW: 'logs.view',
  LOGS_CLEAR: 'logs.clear',
  LOGS_DELETE: 'logs.delete',

  // Repair module (PP Fixing) — ระบบรับงานซ่อมมือถือ
  REPAIR_VIEW: 'repair.view',
  JOBS_VIEW: 'jobs.view',
  JOBS_CREATE: 'jobs.create',
  JOBS_EDIT: 'jobs.edit',
  JOBS_UPDATE_STATUS: 'jobs.update_status',
  JOBS_DELETE: 'jobs.delete',
  JOBS_PRINT: 'jobs.print',
  JOBS_UPLOAD_PHOTO: 'jobs.upload_photo',
  CUSTOMERS_VIEW: 'customers.view',
  CUSTOMERS_CREATE: 'customers.create',
  CUSTOMERS_EDIT: 'customers.edit',
  CUSTOMERS_DELETE: 'customers.delete',
  CUSTOMERS_HISTORY: 'customers.history',
};

/**
 * Map role → permissions
 * - admin: ทุก permission
 * - user: เฉพาะ view พื้นฐาน
 */
const ROLE_PERMISSIONS = {
  admin: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_EDIT,
    PERMISSIONS.USERS_DELETE,
    PERMISSIONS.USERS_TOGGLE,
    PERMISSIONS.USERS_CHANGE_PASSWORD,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_UPDATE,
    PERMISSIONS.BACKUP_VIEW,
    PERMISSIONS.BACKUP_DOWNLOAD,
    PERMISSIONS.BACKUP_RESTORE,
    PERMISSIONS.DATA_VIEW,
    PERMISSIONS.DATA_EXPORT,
    PERMISSIONS.DATA_IMPORT,
    PERMISSIONS.UPLOAD_VIEW,
    PERMISSIONS.UPLOAD_FILE,
    PERMISSIONS.LOGS_VIEW,
    PERMISSIONS.LOGS_CLEAR,
    PERMISSIONS.LOGS_DELETE,
    // Repair module — ผู้ดูแลใช้ได้ทุกสิทธิ์ของระบบซ่อม
    PERMISSIONS.REPAIR_VIEW,
    PERMISSIONS.JOBS_VIEW,
    PERMISSIONS.JOBS_CREATE,
    PERMISSIONS.JOBS_EDIT,
    PERMISSIONS.JOBS_UPDATE_STATUS,
    PERMISSIONS.JOBS_DELETE,
    PERMISSIONS.JOBS_PRINT,
    PERMISSIONS.JOBS_UPLOAD_PHOTO,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_EDIT,
    PERMISSIONS.CUSTOMERS_DELETE,
    PERMISSIONS.CUSTOMERS_HISTORY,
  ],
  user: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_UPDATE,
    // Repair module — user ทั่วไปสามารถใช้งานระบบซ่อมได้ (ไม่รวมลบ/แก้ไขบางอย่าง)
    PERMISSIONS.REPAIR_VIEW,
    PERMISSIONS.JOBS_VIEW,
    PERMISSIONS.JOBS_CREATE,
    PERMISSIONS.JOBS_EDIT,
    PERMISSIONS.JOBS_UPDATE_STATUS,
    PERMISSIONS.JOBS_PRINT,
    PERMISSIONS.JOBS_UPLOAD_PHOTO,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_EDIT,
    PERMISSIONS.CUSTOMERS_HISTORY,
  ],
};

/**
 * ดึง permissions ของ role
 */
function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * ตรวจสอบว่า user มี permission นี้หรือไม่
 */
function hasPermission(user, permission) {
  if (!user || !user.role) return false;
  const perms = getPermissionsForRole(user.role);
  return perms.includes(permission);
}

/**
 * Middleware: ตรวจสอบ permission
 * ใช้: requirePermission(PERMISSIONS.USERS_VIEW)
 *
 * - ถ้า user ไม่ล็อกอิน → redirect /login
 * - ถ้าไม่มี permission → 403
 * - ถ้าเป็น API (Accept: json) → JSON 401/403
 */
function requirePermission(permission) {
  return function (req, res, next) {
    const user = (req.session && req.session.user) || null;
    const isApi = req.accepts(['html', 'json']) === 'json' || req.path.startsWith('/api/');

    if (!user) {
      if (isApi) return res.status(401).json({ success: false, message: 'กรุณาเข้าสู่ระบบก่อน' });
      return res.redirect('/login');
    }

    if (!hasPermission(user, permission)) {
      if (isApi) return res.status(403).json({ success: false, message: 'ไม่มีสิทธิ์เข้าถึง' });
      return res.status(403).render('errors/403', {
        title: '403 - ไม่มีสิทธิ์เข้าถึง',
        message: 'ไม่มีสิทธิ์เข้าถึงหน้านี้',
        description: 'คุณไม่มีสิทธิ์ (' + permission + ') ในการเข้าถึงหน้านี้',
      });
    }

    next();
  };
}

module.exports = {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  getPermissionsForRole,
  hasPermission,
  requirePermission,
};
