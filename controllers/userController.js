/**
 * controllers/userController.js
 * จัดการ CRUD ผู้ใช้
 */

const { userService } = require('../services');

/**
 * GET /users — รายการผู้ใช้
 */
exports.index = (req, res, next) => {
  try {
    const filters = {
      q: req.query.q || '',
      role: req.query.role || '',
      status: req.query.status || '',
    };
    const users = userService.listUsers(filters);

    return res.render('users/index', {
      title: 'จัดการผู้ใช้',
      users,
      filters,
      flash: null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /users/new — ฟอร์มเพิ่มผู้ใช้
 */
exports.showCreate = (req, res) => {
  return res.render('users/form', {
    title: 'เพิ่มผู้ใช้',
    mode: 'create',
    user: { username: '', full_name: '', email: '', role: 'user', is_active: 1 },
    errors: [],
  });
};

/**
 * POST /users — สร้างผู้ใช้ใหม่
 */
exports.create = async (req, res, next) => {
  try {
    const { username, password, full_name, email, role, is_active } = req.body || {};
    const { user, errors } = await userService.createUser({
      username,
      password,
      fullName: full_name,
      email,
      role: role || 'user',
      isActive: is_active === 'on' || is_active === '1' ? 1 : 0,
    });

    if (errors.length > 0) {
      return res.status(400).render('users/form', {
        title: 'เพิ่มผู้ใช้',
        mode: 'create',
        user: { username, full_name, email, role: role || 'user', is_active: is_active ? 1 : 0 },
        errors,
      });
    }

    return res.redirect('/users?created=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /users/:id/edit — ฟอร์มแก้ไข
 */
exports.showEdit = (req, res, next) => {
  try {
    const user = userService.getUser(req.params.id);
    if (!user) {
      return res.status(404).render('errors/404', { message: 'ไม่พบผู้ใช้', description: '' });
    }
    return res.render('users/form', {
      title: 'แก้ไขผู้ใช้',
      mode: 'edit',
      user,
      errors: [],
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /users/:id — อัปเดตผู้ใช้
 */
exports.update = async (req, res, next) => {
  try {
    const { full_name, email, role, is_active } = req.body || {};
    const { user, errors } = await userService.updateUser(req.params.id, {
      fullName: full_name,
      email,
      role: role || 'user',
      isActive: is_active === 'on' || is_active === '1' ? 1 : 0,
    });

    if (errors.length > 0) {
      const existing = userService.getUser(req.params.id);
      return res.status(400).render('users/form', {
        title: 'แก้ไขผู้ใช้',
        mode: 'edit',
        user: existing,
        errors,
      });
    }

    return res.redirect('/users?updated=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /users/:id/delete — ลบผู้ใช้
 */
exports.delete = (req, res, next) => {
  try {
    const result = userService.deleteUser(req.params.id, req.session.user.id);
    if (!result.success) {
      return res.redirect('/users?error=' + encodeURIComponent(result.errors.join(',')));
    }
    return res.redirect('/users?deleted=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /users/:id/toggle — สลับสถานะ active
 */
exports.toggle = (req, res, next) => {
  try {
    userService.toggleActive(req.params.id);
    return res.redirect('/users?updated=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /users/:id/password — ฟอร์มเปลี่ยนรหัสผ่าน
 */
exports.showChangePassword = (req, res, next) => {
  try {
    const user = userService.getUser(req.params.id);
    if (!user) {
      return res.status(404).render('errors/404', { message: 'ไม่พบผู้ใช้', description: '' });
    }
    return res.render('users/password', {
      title: 'เปลี่ยนรหัสผ่าน',
      user,
      errors: [],
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /users/:id/password — เปลี่ยนรหัสผ่าน
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { new_password, confirm_password } = req.body || {};
    const errors = [];

    if (!new_password || new_password.length < 6) {
      errors.push('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
    }
    if (new_password !== confirm_password) {
      errors.push('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
    }

    if (errors.length > 0) {
      const user = userService.getUser(req.params.id);
      return res.status(400).render('users/password', {
        title: 'เปลี่ยนรหัสผ่าน',
        user,
        errors,
      });
    }

    const result = await userService.changePassword(req.params.id, new_password);
    if (!result.success) {
      const user = userService.getUser(req.params.id);
      return res.status(400).render('users/password', {
        title: 'เปลี่ยนรหัสผ่าน',
        user,
        errors: result.errors,
      });
    }

    return res.redirect('/users?updated=1');
  } catch (err) {
    return next(err);
  }
};