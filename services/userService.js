/**
 * services/userService.js
 * business logic สำหรับจัดการผู้ใช้
 */

const bcrypt = require('bcryptjs');
const { User } = require('../models');
const logger = require('../utils/logger');
const { isEmail, isUsername, isPassword } = require('../utils/validation');

/**
 * ดึงผู้ใช้ทั้งหมด (พร้อม filter)
 */
function listUsers(filters) {
  return User.search(filters || {});
}

/**
 * ดึงข้อมูลผู้ใช้ตาม id
 */
function getUser(id) {
  return User.findById(id);
}

/**
 * สร้างผู้ใช้ใหม่
 * คืน { user, errors }
 */
async function createUser({ username, password, fullName, email, role }) {
  const errors = [];

  // Validate
  if (!username || !isUsername(username)) {
    errors.push('ชื่อผู้ใช้ต้องเป็น a-z, A-Z, 0-9 หรือ _ ความยาว 3-32 ตัว');
  }
  if (!password || !isPassword(password)) {
    errors.push('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
  }
  if (email && !isEmail(email)) {
    errors.push('รูปแบบอีเมลไม่ถูกต้อง');
  }
  if (!['user', 'admin'].includes(role)) {
    errors.push('บทบาทไม่ถูกต้อง');
  }

  if (errors.length > 0) return { user: null, errors };

  // ตรวจสอบ username ซ้ำ
  if (User.findByUsername(username)) {
    return { user: null, errors: ['ชื่อผู้ใช้นี้ถูกใช้แล้ว'] };
  }
  if (email && User.findByEmail(email)) {
    return { user: null, errors: ['อีเมลนี้ถูกใช้แล้ว'] };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = User.create({ username, password: hashedPassword, fullName, email, role, isActive: 1 });

  logger.info('สร้างผู้ใช้ใหม่', { username, role, byUserId: arguments[1] || null });
  return { user, errors: [] };
}

/**
 * แก้ไขข้อมูลผู้ใช้ (ไม่รวม password)
 */
async function updateUser(id, { fullName, email, role, isActive }) {
  const user = User.findById(id);
  if (!user) return { user: null, errors: ['ไม่พบผู้ใช้'] };

  const errors = [];
  if (email && !isEmail(email)) {
    errors.push('รูปแบบอีเมลไม่ถูกต้อง');
  }
  if (!['user', 'admin'].includes(role)) {
    errors.push('บทบาทไม่ถูกต้อง');
  }

  // ตรวจสอบ email ซ้ำ (เฉพาะกรณีเปลี่ยน)
  if (email && email !== user.email) {
    const existing = User.findByEmail(email);
    if (existing && existing.id !== user.id) {
      errors.push('อีเมลนี้ถูกใช้แล้ว');
    }
  }

  if (errors.length > 0) return { user: null, errors };

  User.update(id, { fullName, email, role, isActive });
  logger.info('แก้ไขข้อมูลผู้ใช้', { userId: id });
  return { user: User.findById(id), errors: [] };
}

/**
 * เปลี่ยนรหัสผ่าน
 */
async function changePassword(id, newPassword, { requireOld = false, oldPassword = null } = {}) {
  const user = User.findById(id);
  if (!user) return { success: false, errors: ['ไม่พบผู้ใช้'] };

  if (requireOld && oldPassword) {
    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) return { success: false, errors: ['รหัสผ่านเดิมไม่ถูกต้อง'] };
  }

  if (!newPassword || !isPassword(newPassword)) {
    return { success: false, errors: ['รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร'] };
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  User.updatePassword(id, hashedPassword);
  logger.info('เปลี่ยนรหัสผ่าน', { userId: id });
  return { success: true, errors: [] };
}

/**
 * ลบผู้ใช้ (ไม่ให้ลบตัวเอง)
 */
function deleteUser(id, currentUserId) {
  if (parseInt(id, 10) === parseInt(currentUserId, 10)) {
    return { success: false, errors: ['ไม่สามารถลบบัญชีตัวเองได้'] };
  }
  const user = User.findById(id);
  if (!user) return { success: false, errors: ['ไม่พบผู้ใช้'] };

  User.deleteById(id);
  logger.info('ลบผู้ใช้', { userId: id, deletedBy: currentUserId });
  return { success: true, errors: [] };
}

/**
 * Toggle สถานะ active/inactive
 */
function toggleActive(id) {
  const user = User.findById(id);
  if (!user) return { success: false, errors: ['ไม่พบผู้ใช้'] };
  User.update(id, {
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    isActive: user.is_active ? 0 : 1,
  });
  logger.info('เปลี่ยนสถานะผู้ใช้', { userId: id, isActive: !user.is_active });
  return { success: true, errors: [] };
}

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  changePassword,
  deleteUser,
  toggleActive,
};