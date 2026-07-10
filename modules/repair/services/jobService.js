/**
 * modules/repair/services/jobService.js
 * Business logic หลักของระบบรับงานซ่อม (PP Fixing)
 *
 * ครอบคลุม:
 * - สร้าง/แก้ไข/ลบ ใบรับซ่อม
 * - เปลี่ยนสถานะ (พร้อมบันทึก log)
 * - ค้นหา/กรอง
 * - จัดการรูปถ่าย (ก่อน/หลังซ่อม)
 * - พิมพ์ใบรับซ่อม (ดึงข้อมูลรวมลูกค้า)
 */

const { Job, JobStatus, JobPhoto, JobStatusLog, Customer } = require('../models');
const logger = require('../../../utils/logger');

/* ====== List / Search ====== */

/**
 * ดึงรายการใบรับซ่อม พร้อม filter
 */
function listJobs(filter = {}) {
  return Job.search(filter);
}

/**
 * ดึงจำนวนงานตามสถานะ (ใช้ใน dashboard mini)
 */
function getStatusCounts() {
  return Job.countByStatus();
}

function listStatuses({ activeOnly = true } = {}) {
  return activeOnly ? JobStatus.findActive() : JobStatus.findAll();
}

function getStatus(code) {
  return JobStatus.findByCode(code);
}

/* ====== Get / Detail ====== */

/**
 * ดึงรายละเอียดใบรับซ่อม พร้อมข้อมูลลูกค้า สถานะ รูปถ่าย ประวัติ
 * คืน { job, photos, statusLogs } หรือ null ถ้าไม่เจอ
 */
function getJobDetail(id) {
  const job = Job.findById(id);
  if (!job) return null;

  const photos = JobPhoto.findByJobId(id);
  const statusLogs = JobStatusLog.findByJobId(id);

  return { job, photos, statusLogs };
}

/* ====== Create ====== */

/**
 * สร้างใบรับซ่อมใหม่
 * คืน { job, errors }
 *
 * Logic:
 * - ถ้ามี customerId → ใช้ลูกค้าเดิม
 * - ถ้าไม่มี → สร้างลูกค้าใหม่จาก customerName + customerPhone
 * - validate ฟิลด์ที่จำเป็น
 */
function createJob({ customerId, customerName, customerPhone, brand, model, imei, color, devicePassword, problem, accessories, estimatedPrice, promisedAt, technician, note }, currentUser) {
  const errors = [];

  const trimmedProblem = problem ? String(problem).trim() : '';
  if (!trimmedProblem) errors.push('กรุณากรอกอาการเสีย');

  let realCustomerId = customerId ? parseInt(customerId, 10) : null;
  let isNewCustomer = false;
  let newCustomer = null;

  if (!realCustomerId) {
    // ต้องสร้างลูกค้าใหม่
    if (!customerName || !customerPhone) {
      errors.push('กรุณาเลือกลูกค้าเดิม หรือกรอกชื่อ+เบอร์โทรเพื่อสร้างลูกค้าใหม่');
    }
  }

  if (errors.length > 0) return { job: null, errors };

  // ถ้ายังไม่มี customer_id → หา/สร้างลูกค้า
  if (!realCustomerId) {
    const existing = Customer.findByPhone(customerPhone);
    if (existing) {
      // เบอร์โทรตรงกับลูกค้าเดิม → ใช้ id เดิม (เพิ่มประวัติงานซ่อมให้)
      realCustomerId = existing.id;
    } else {
      newCustomer = Customer.create({
        name: customerName,
        phone: customerPhone,
        phone2: null, lineId: null, email: null, address: null, note: null,
      });
      realCustomerId = newCustomer.id;
      isNewCustomer = true;
    }
  }

  const imeiClean = imei ? String(imei).trim() : null;

  const job = Job.create({
    customerId: realCustomerId,
    brand: brand || null,
    model: model || null,
    imei: imeiClean,
    color: color || null,
    devicePassword: devicePassword || null,
    problem: trimmedProblem,
    accessories: accessories || null,
    estimatedPrice: estimatedPrice ? Number(estimatedPrice) : 0,
    finalPrice: 0,
    statusCode: 'received',
    receivedAt: new Date().toISOString(),
    promisedAt: promisedAt || null,
    technician: technician || null,
    note: note || null,
    createdBy: currentUser ? currentUser.id : null,
  });

  // บันทึก log เริ่มต้น
  JobStatusLog.create({
    jobId: job.id,
    fromStatus: null,
    toStatus: 'received',
    note: 'เปิดใบรับซ่อม',
    changedBy: currentUser ? currentUser.id : null,
  });

  logger.info('สร้างใบรับซ่อมใหม่', {
    jobId: job.id,
    jobNo: job.job_no,
    customerId: realCustomerId,
    isNewCustomer,
  });

  return { job, errors: [], isNewCustomer, newCustomer };
}

/* ====== Update ====== */

/**
 * แก้ไขใบรับซ่อม
 */
function updateJob(id, data, currentUser) {
  const existing = Job.findById(id);
  if (!existing) return { job: null, errors: ['ไม่พบใบรับซ่อม'] };

  const errors = [];
  const trimmedProblem = data.problem ? String(data.problem).trim() : '';
  if (!trimmedProblem) errors.push('กรุณากรอกอาการเสีย');

  // ห้ามแก้ลูกค้า (ถ้าจำเป็นต้องเปลี่ยน → สร้างใบใหม่)
  if (data.customerId && parseInt(data.customerId, 10) !== existing.customer_id) {
    errors.push('ไม่สามารถเปลี่ยนลูกค้าได้ — กรุณาสร้างใบรับซ่อมใหม่');
  }

  if (errors.length > 0) return { job: null, errors };

  Job.update(id, {
    customerId: existing.customer_id,
    brand: data.brand || null,
    model: data.model || null,
    imei: data.imei ? String(data.imei).trim() : null,
    color: data.color || null,
    devicePassword: data.devicePassword || null,
    problem: trimmedProblem,
    accessories: data.accessories || null,
    estimatedPrice: data.estimatedPrice ? Number(data.estimatedPrice) : 0,
    finalPrice: data.finalPrice ? Number(data.finalPrice) : (existing.final_price || 0),
    promisedAt: data.promisedAt || null,
    technician: data.technician || null,
    note: data.note || null,
  });

  const updated = Job.findById(id);
  logger.info('แก้ไขใบรับซ่อม', { jobId: id, jobNo: updated.job_no });
  return { job: updated, errors: [] };
}

/* ====== Status ====== */

/**
 * เปลี่ยนสถานะ — เช็คว่าสถานะใหม่ถูกต้อง + ไม่ใช่ terminal แล้ว
 * คืน { job, errors }
 */
function updateJobStatus(id, newStatusCode, note, currentUser) {
  const existing = Job.findById(id);
  if (!existing) return { job: null, errors: ['ไม่พบใบรับซ่อม'] };

  const errors = [];

  // เช็คว่าสถานะใหม่มีอยู่จริง
  const newStatus = JobStatus.findByCode(newStatusCode);
  if (!newStatus) {
    errors.push('ไม่พบสถานะ ' + newStatusCode);
  } else {
    // ถ้าสถานะเดิมเป็น terminal แล้ว ไม่ให้เปลี่ยน
    const currentStatus = JobStatus.findByCode(existing.status_code);
    if (currentStatus && currentStatus.is_terminal) {
      errors.push('งานนี้จบสถานะ "' + currentStatus.label + '" แล้ว ไม่สามารถเปลี่ยนสถานะได้อีก');
    }
    // ห้ามเปลี่ยนเป็น status เดียวกัน
    if (existing.status_code === newStatusCode) {
      errors.push('งานนี้อยู่ในสถานะ "' + newStatus.label + '" อยู่แล้ว');
    }
  }

  if (errors.length > 0) return { job: null, errors };

  Job.updateStatus(id, newStatusCode, currentUser ? currentUser.id : null);
  JobStatusLog.create({
    jobId: id,
    fromStatus: existing.status_code,
    toStatus: newStatusCode,
    note: note || null,
    changedBy: currentUser ? currentUser.id : null,
  });

  const updated = Job.findById(id);
  logger.info('เปลี่ยนสถานะใบรับซ่อม', {
    jobId: id,
    jobNo: updated.job_no,
    from: existing.status_code,
    to: newStatusCode,
  });
  return { job: updated, errors: [] };
}

/* ====== Delete ====== */

/**
 * ลบใบรับซ่อม
 */
function deleteJob(id) {
  const existing = Job.findById(id);
  if (!existing) return { success: false, errors: ['ไม่พบใบรับซ่อม'] };
  if (existing.status_code === 'delivered' || existing.status_code === 'cancelled') {
    // อนุญาตให้ลบได้ แต่แจ้งเตือน
  }
  Job.deleteById(id);
  logger.info('ลบใบรับซ่อม', { jobId: id, jobNo: existing.job_no });
  return { success: true, errors: [] };
}

/* ====== Photos ====== */

/**
 * เพิ่มรูปถ่ายให้ใบรับซ่อม
 */
function addJobPhoto({ jobId, filePath, fileName, caption, photoType }, currentUser) {
  const existing = Job.findById(jobId);
  if (!existing) return { photoId: null, errors: ['ไม่พบใบรับซ่อม'] };

  const photoId = JobPhoto.create({
    jobId,
    filePath,
    fileName,
    caption,
    photoType: ['before', 'after', 'other'].includes(photoType) ? photoType : 'before',
    createdBy: currentUser ? currentUser.id : null,
  });
  logger.info('เพิ่มรูปภาพงานซ่อม', { jobId, photoId, type: photoType });
  return { photoId, errors: [] };
}

/**
 * ลบรูป — คืน path ของไฟล์ (ให้ controller ลบไฟล์จริง)
 */
function deleteJobPhoto(photoId, currentUser) {
  const photo = JobPhoto.findById(photoId);
  if (!photo) return { filePath: null, errors: ['ไม่พบรูป'] };
  JobPhoto.deleteById(photoId);
  logger.info('ลบรูปภาพงานซ่อม', { photoId, jobId: photo.job_id });
  return { filePath: photo.file_path, errors: [] };
}

/* ====== Customer Lookup ====== */

/**
 * ดึงประวัติการซ่อมของลูกค้า
 */
function getCustomerHistory(customerId) {
  const customer = Customer.findById(customerId);
  if (!customer) return null;
  const jobs = Job.findByCustomerId(customerId);
  return { customer, jobs };
}

/**
 * ค้นหาจาก IMEI
 */
function searchByImei(imei) {
  return Job.findByImei(imei);
}

/**
 * สร้าง track URL สำหรับลูกค้า
 */
function getTrackUrl(req, token) {
  const protocol = req.protocol;
  const host = req.get('host');
  return protocol + '://' + host + '/track/' + token;
}

module.exports = {
  listJobs,
  getStatusCounts,
  listStatuses,
  getStatus,
  getJobDetail,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
  addJobPhoto,
  deleteJobPhoto,
  getCustomerHistory,
  searchByImei,
  getTrackUrl,
};
