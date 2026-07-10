/**
 * modules/repair/controllers/jobController.js
 * Controller สำหรับจัดการใบรับซ่อม (PP Fixing)
 *
 * Routing (mounted ที่ /repair):
 * - GET  /jobs            → index (รายการ)
 * - GET  /jobs/new        → showCreate
 * - POST /jobs            → create
 * - GET  /jobs/:id        → view (รายละเอียด)
 * - GET  /jobs/:id/edit   → showEdit
 * - POST /jobs/:id        → update
 * - POST /jobs/:id/delete → delete
 * - POST /jobs/:id/status → updateStatus
 * - POST /jobs/:id/photos → uploadPhoto
 * - POST /jobs/:id/photos/:photoId/delete → deletePhoto
 * - GET  /jobs/:id/slip   → printSlip (ใบรับซ่อม A5)
 */

const path = require('path');
const fs = require('fs');
const { jobService, customerService } = require('../services');
const { Customer } = require('../models');

const UPLOAD_BASE = path.join(process.cwd(), 'uploads', 'jobs');

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_BASE)) {
    fs.mkdirSync(UPLOAD_BASE, { recursive: true });
  }
}

/**
 * GET /repair/jobs — รายการใบรับซ่อม (พร้อม filter)
 */
exports.index = (req, res, next) => {
  try {
    const filters = {
      q: req.query.q || '',
      status: req.query.status || '',
      customerId: req.query.customer_id || '',
      dateFrom: req.query.date_from || '',
      dateTo: req.query.date_to || '',
    };
    const jobs = jobService.listJobs(filters);
    const statuses = jobService.listStatuses({ activeOnly: true });
    const statusCounts = jobService.getStatusCounts();

    return res.render('jobs/index', {
      title: 'งานซ่อม',
      jobs,
      statuses,
      filters,
      statusCounts,
      flash: null,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/jobs/new — ฟอร์มรับงานใหม่
 */
exports.showCreate = (req, res) => {
  const customerId = req.query.customer_id || '';
  let customer = null;
  if (customerId) {
    customer = customerService.getCustomer(customerId);
  }

  return res.render('jobs/form', {
    title: 'รับงานซ่อมใหม่',
    mode: 'create',
    job: {
      customer_id: customerId,
      brand: '', model: '', imei: '', color: '',
      device_password: '', problem: '', accessories: '',
      estimated_price: '', promised_at: '', technician: '', note: '',
    },
    customer: customer,
    statuses: jobService.listStatuses({ activeOnly: true }),
    errors: [],
  });
};

/**
 * POST /repair/jobs — สร้างใบรับซ่อมใหม่
 */
exports.create = (req, res, next) => {
  try {
    const b = req.body || {};
    const { job, errors, isNewCustomer } = jobService.createJob({
      customerId: b.customer_id,
      customerName: b.customer_name,
      customerPhone: b.customer_phone,
      brand: b.brand,
      model: b.model,
      imei: b.imei,
      color: b.color,
      devicePassword: b.device_password,
      problem: b.problem,
      accessories: b.accessories,
      estimatedPrice: b.estimated_price,
      promisedAt: b.promised_at,
      technician: b.technician,
      note: b.note,
    }, req.session.user);

    if (errors.length > 0) {
      return res.status(400).render('jobs/form', {
        title: 'รับงานซ่อมใหม่',
        mode: 'create',
        job: {
          customer_id: b.customer_id, brand: b.brand, model: b.model,
          imei: b.imei, color: b.color, device_password: b.device_password,
          problem: b.problem, accessories: b.accessories,
          estimated_price: b.estimated_price, promised_at: b.promised_at,
          technician: b.technician, note: b.note,
        },
        customer: b.customer_id ? customerService.getCustomer(b.customer_id) : null,
        statuses: jobService.listStatuses({ activeOnly: true }),
        errors,
      });
    }

    const qs = isNewCustomer ? '?created=1&new_customer=1' : '?created=1';
    return res.redirect('/repair/jobs/' + job.id + qs);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/jobs/:id — รายละเอียด
 */
exports.view = (req, res, next) => {
  try {
    const detail = jobService.getJobDetail(req.params.id);
    if (!detail) {
      return res.status(404).render('errors/404', {
        title: 'ไม่พบใบรับซ่อม',
        message: 'ไม่พบใบรับซ่อม',
        description: '',
      });
    }

    const flashCreated = req.query.created === '1';
    const flashNewCustomer = req.query.new_customer === '1';
    const flashUpdated = req.query.updated === '1';
    const flashDeleted = req.query.deleted === '1';
    const flashError = req.query.error || null;

    const flash = flashCreated ? { type: 'success', message: 'สร้างใบรับซ่อมเรียบร้อย'
      + (flashNewCustomer ? ' (และสร้างลูกค้าใหม่ด้วย)' : '') }
      : flashUpdated ? { type: 'success', message: 'อัปเดตเรียบร้อย' }
      : flashDeleted ? { type: 'success', message: 'ลบเรียบร้อย' }
      : flashError ? { type: 'error', message: flashError }
      : null;

    const trackUrl = jobService.getTrackUrl(req, detail.job.track_token);

    return res.render('jobs/view', {
      title: 'ใบรับซ่อม ' + detail.job.job_no,
      detail,
      statuses: jobService.listStatuses({ activeOnly: true }),
      trackUrl,
      flash,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/jobs/:id/edit — ฟอร์มแก้ไข
 */
exports.showEdit = (req, res, next) => {
  try {
    const detail = jobService.getJobDetail(req.params.id);
    if (!detail) {
      return res.status(404).render('errors/404', { title: 'ไม่พบ', message: 'ไม่พบใบรับซ่อม' });
    }
    return res.render('jobs/form', {
      title: 'แก้ไขใบรับซ่อม',
      mode: 'edit',
      job: detail.job,
      customer: {
        id: detail.job.customer_id,
        name: detail.job.customer_name,
        phone: detail.job.customer_phone,
      },
      statuses: jobService.listStatuses({ activeOnly: true }),
      errors: [],
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /repair/jobs/:id — อัปเดต
 */
exports.update = (req, res, next) => {
  try {
    const b = req.body || {};
    const { job, errors } = jobService.updateJob(req.params.id, {
      customerId: b.customer_id,
      brand: b.brand,
      model: b.model,
      imei: b.imei,
      color: b.color,
      devicePassword: b.device_password,
      problem: b.problem,
      accessories: b.accessories,
      estimatedPrice: b.estimated_price,
      finalPrice: b.final_price,
      promisedAt: b.promised_at,
      technician: b.technician,
      note: b.note,
    }, req.session.user);

    if (errors.length > 0) {
      const detail = jobService.getJobDetail(req.params.id);
      return res.status(400).render('jobs/form', {
        title: 'แก้ไขใบรับซ่อม',
        mode: 'edit',
        job: detail ? detail.job : { id: req.params.id },
        customer: detail ? { id: detail.job.customer_id, name: detail.job.customer_name, phone: detail.job.customer_phone } : null,
        statuses: jobService.listStatuses({ activeOnly: true }),
        errors,
      });
    }
    return res.redirect('/repair/jobs/' + req.params.id + '?updated=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /repair/jobs/:id/delete — ลบ
 */
exports.delete = (req, res, next) => {
  try {
    const result = jobService.deleteJob(req.params.id);
    if (!result.success) {
      return res.redirect('/repair/jobs?error=' + encodeURIComponent(result.errors.join(',')));
    }
    return res.redirect('/repair/jobs?deleted=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /repair/jobs/:id/status — เปลี่ยนสถานะ
 */
exports.updateStatus = (req, res, next) => {
  try {
    const { status, note } = req.body || {};
    const { job, errors } = jobService.updateJobStatus(req.params.id, status, note, req.session.user);
    if (errors.length > 0) {
      return res.redirect('/repair/jobs/' + req.params.id + '?error=' + encodeURIComponent(errors.join(',')));
    }
    return res.redirect('/repair/jobs/' + req.params.id + '?updated=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /repair/jobs/:id/photos — อัปโหลดรูป
 */
exports.uploadPhoto = (req, res, next) => {
  try {
    if (!req.file) {
      return res.redirect('/repair/jobs/' + req.params.id + '?error=ไม่พบไฟล์');
    }
    ensureUploadDir();
    // multer เก็บไฟล์ที่ uploads/ ให้ย้ายไปยัง uploads/jobs/<jobId>/
    const jobUploadDir = path.join(UPLOAD_BASE, String(req.params.id));
    if (!fs.existsSync(jobUploadDir)) {
      fs.mkdirSync(jobUploadDir, { recursive: true });
    }
    const newPath = path.join(jobUploadDir, req.file.filename);
    fs.renameSync(req.file.path, newPath);
    const relativePath = '/uploads/jobs/' + req.params.id + '/' + req.file.filename;

    const photoType = req.body.photo_type || 'before';
    const caption = req.body.caption || null;

    jobService.addJobPhoto({
      jobId: parseInt(req.params.id, 10),
      filePath: relativePath,
      fileName: req.file.originalname,
      caption,
      photoType,
    }, req.session.user);

    return res.redirect('/repair/jobs/' + req.params.id + '?updated=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /repair/jobs/:id/photos/:photoId/delete — ลบรูป
 */
exports.deletePhoto = (req, res, next) => {
  try {
    const { filePath, errors } = jobService.deleteJobPhoto(req.params.photoId, req.session.user);
    if (errors.length > 0) {
      return res.redirect('/repair/jobs/' + req.params.id + '?error=' + encodeURIComponent(errors.join(',')));
    }
    // ลบไฟล์จริง (best effort)
    if (filePath) {
      const absPath = path.join(process.cwd(), filePath.replace(/^\//, ''));
      try { if (fs.existsSync(absPath)) fs.unlinkSync(absPath); } catch (_) { /* ignore */ }
    }
    return res.redirect('/repair/jobs/' + req.params.id + '?updated=1');
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /repair/jobs/:id/slip — ใบรับซ่อม (A5 print)
 */
exports.printSlip = (req, res, next) => {
  try {
    const detail = jobService.getJobDetail(req.params.id);
    if (!detail) {
      return res.status(404).render('errors/404', { title: 'ไม่พบ', message: 'ไม่พบใบรับซ่อม' });
    }
    // ดึงข้อมูลร้านจาก settings (สำหรับ header/footer ของใบ)
    let shop = {};
    try {
      const Setting = require('../../../models/Setting');
      const keys = ['shop_name', 'shop_phone', 'shop_address', 'shop_tax_id', 'line_official', 'business_hours', 'slip_footer', 'logo_url'];
      keys.forEach((k) => {
        const row = Setting.get(k);
        if (row) shop[k] = row.value;
      });
    } catch (e) { /* ignore */ }
    const trackUrl = jobService.getTrackUrl(req, detail.job.track_token);
    return res.render('jobs/slip', {
      title: 'พิมพ์ใบรับซ่อม ' + detail.job.job_no,
      detail,
      shop,
      trackUrl,
      // สำหรับ slip — ไม่ใช้ layout เต็ม ใช้ standalone
      layout: false,
    });
  } catch (err) {
    return next(err);
  }
};
