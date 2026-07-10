/**
 * modules/repair/services/trackService.js
 * Business logic สำหรับหน้า "ติดตามงาน" (public — ไม่ต้อง login)
 *
 * ลูกค้าสามารถเปิดลิงก์ "/track/<token>" เพื่อดูสถานะงานของตัวเอง
 * โดยไม่ต้องเข้าสู่ระบบ
 */

const { Job, JobStatusLog, JobPhoto } = require('../models');

/**
 * ดึงข้อมูลสำหรับหน้าติดตาม — ซ่อนข้อมูลที่ละเอียดอ่อน
 * คืน { job, logs, photos, sensitive } หรือ null
 */
function getTrackData(token) {
  const job = Job.findByTrackToken(token);
  if (!job) return null;

  // ดึงประวัติการเปลี่ยนสถานะ (ไม่เอา changed_by)
  const logs = JobStatusLog.findByJobId(job.id).map((l) => ({
    id: l.id,
    from_status: l.from_status,
    to_status: l.to_status,
    note: l.note,
    changed_at: l.changed_at,
  }));

  // รูปภาพ (เฉพาะ after กับ before — ไม่เอาข้อมูลผู้อัปโหลด)
  const photos = JobPhoto.findByJobId(job.id).map((p) => ({
    id: p.id,
    file_path: p.file_path,
    photo_type: p.photo_type,
    caption: p.caption,
  }));

  // sanitize — ไม่ส่ง device_password ให้ public
  const safeJob = {
    id: job.id,
    job_no: job.job_no,
    brand: job.brand,
    model: job.model,
    color: job.color,
    problem: job.problem,
    accessories: job.accessories,
    status_code: job.status_code,
    status_label: job.status_label,
    status_color: job.status_color,
    received_at: job.received_at,
    promised_at: job.promised_at,
    completed_at: job.completed_at,
    delivered_at: job.delivered_at,
    technician: job.technician,
    note: job.note,
    customer_name: job.customer_name,
    customer_phone: job.customer_phone,
  };

  return { job: safeJob, logs, photos };
}

module.exports = {
  getTrackData,
};
