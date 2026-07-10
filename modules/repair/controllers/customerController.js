/**
 * modules/repair/controllers/customerController.js
 * Controller สำหรับจัดการลูกค้า (PP Fixing)
 *
 * Routing (mounted ที่ /repair):
 * - GET  /customers              → index
 * - GET  /customers/new          → showCreate
 * - POST /customers              → create
 * - GET  /customers/:id          → view (พร้อมประวัติการซ่อม)
 * - GET  /customers/:id/edit     → showEdit
 * - POST /customers/:id          → update
 * - POST /customers/:id/delete   → delete
 * - GET  /customers/search       → search (HTML — return ไปยัง list)
 */

const { customerService, jobService } = require('../services');

/**
 * GET /repair/customers — รายการลูกค้า
 */
exports.index = (req, res, next) => {
  try {
    const q = req.query.q || '';
    const customers = customerService.searchCustomers(q, 200);
    return res.render('customers/index', {
      title: 'ลูกค้า',
      customers,
      q,
      flash: null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/customers/new — ฟอร์มเพิ่มลูกค้า
 */
exports.showCreate = (req, res) => {
  return res.render('customers/form', {
    title: 'เพิ่มลูกค้าใหม่',
    mode: 'create',
    customer: { name: '', phone: '', phone2: '', line_id: '', email: '', address: '', note: '' },
    errors: [],
  });
};

/**
 * POST /repair/customers — สร้างลูกค้าใหม่
 */
exports.create = (req, res, next) => {
  try {
    const b = req.body || {};
    const { customer, errors } = customerService.createCustomer({
      name: b.name,
      phone: b.phone,
      phone2: b.phone2,
      lineId: b.line_id,
      email: b.email,
      address: b.address,
      note: b.note,
    });

    if (errors.length > 0) {
      // ไม่ใช่ error จริง — เป็น "เบอร์ซ้ำ" → redirect ไปใช้ลูกค้าเดิม
      if (customer && customer.id) {
        return res.redirect('/repair/customers/' + customer.id + '?info=เบอร์โทรนี้มีลูกค้าเดิมอยู่แล้ว');
      }
      return res.status(400).render('customers/form', {
        title: 'เพิ่มลูกค้าใหม่',
        mode: 'create',
        customer: { name: b.name, phone: b.phone, phone2: b.phone2, line_id: b.line_id, email: b.email, address: b.address, note: b.note },
        errors,
      });
    }

    // ถ้ามาจาก flow สร้างใบงาน → redirect กลับไปสร้างใบรับซ่อมต่อ
    if (req.body.redirect_to === 'new_job' && customer && customer.id) {
      return res.redirect('/repair/jobs/new?customer_id=' + customer.id);
    }
    return res.redirect('/repair/customers/' + customer.id + '?created=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/customers/:id — รายละเอียด + ประวัติการซ่อม
 */
exports.view = (req, res, next) => {
  try {
    const history = jobService.getCustomerHistory(req.params.id);
    if (!history) {
      return res.status(404).render('errors/404', { title: 'ไม่พบ', message: 'ไม่พบลูกค้า' });
    }
    return res.render('customers/view', {
      title: 'ลูกค้า ' + history.customer.name,
      customer: history.customer,
      jobs: history.jobs,
      statuses: jobService.listStatuses({ activeOnly: true }),
      flash: req.query.created === '1' ? { type: 'success', message: 'เพิ่มลูกค้าเรียบร้อย' }
        : req.query.updated === '1' ? { type: 'success', message: 'อัปเดตเรียบร้อย' }
        : req.query.info ? { type: 'info', message: req.query.info }
        : null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/customers/:id/edit — ฟอร์มแก้ไข
 */
exports.showEdit = (req, res, next) => {
  try {
    const customer = customerService.getCustomer(req.params.id);
    if (!customer) {
      return res.status(404).render('errors/404', { title: 'ไม่พบ', message: 'ไม่พบลูกค้า' });
    }
    return res.render('customers/form', {
      title: 'แก้ไขลูกค้า',
      mode: 'edit',
      customer,
      errors: [],
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /repair/customers/:id — อัปเดต
 */
exports.update = (req, res, next) => {
  try {
    const b = req.body || {};
    const { customer, errors } = customerService.updateCustomer(req.params.id, {
      name: b.name,
      phone: b.phone,
      phone2: b.phone2,
      lineId: b.line_id,
      email: b.email,
      address: b.address,
      note: b.note,
    });

    if (errors.length > 0) {
      const existing = customerService.getCustomer(req.params.id);
      return res.status(400).render('customers/form', {
        title: 'แก้ไขลูกค้า',
        mode: 'edit',
        customer: existing,
        errors,
      });
    }
    return res.redirect('/repair/customers/' + req.params.id + '?updated=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /repair/customers/:id/delete — ลบ
 */
exports.delete = (req, res, next) => {
  try {
    const result = customerService.deleteCustomer(req.params.id);
    if (!result.success) {
      return res.redirect('/repair/customers?error=' + encodeURIComponent(result.errors.join(',')));
    }
    return res.redirect('/repair/customers?deleted=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/customers/search — ค้นหาลูกค้า (q)
 * ถ้ามี redirect จะ redirect กลับไป
 */
exports.search = (req, res) => {
  const q = req.query.q || '';
  if (req.query.redirect === 'new_job') {
    // หาลูกค้าจากเบอร์/ชื่อ → ถ้าเจอ → ไปฟอร์มใหม่พร้อม pre-fill
    const phone = req.query.phone || q;
    if (phone) {
      const existing = customerService.findCustomerByPhone(phone);
      if (existing) {
        return res.redirect('/repair/jobs/new?customer_id=' + existing.id);
      }
    }
    return res.redirect('/repair/customers/new?phone=' + encodeURIComponent(phone) + '&name=' + encodeURIComponent(q || ''));
  }
  return res.redirect('/repair/customers?q=' + encodeURIComponent(q));
};
