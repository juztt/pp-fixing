/**
 * controllers/dashboardController.js
 * หน้าแดชบอร์ดหลัก — แสดงข้อมูลพื้นฐานของระบบ
 *
 * ดึงสถิติจากระบบซ่อม (PP Fixing) เพื่อให้เห็นภาพรวมงานในร้าน
 */

const { User } = require('../models');
const { jobService } = require('../modules/repair/services');

exports.index = (req, res) => {
  // นับงานตามสถานะ (จาก repair module)
  let jobStats = [];
  let todayJobs = 0;
  let pendingJobs = 0;
  try {
    jobStats = jobService.getStatusCounts();
    const all = jobService.listJobs({});
    const today = new Date().toISOString().substr(0, 10);
    todayJobs = all.filter((j) => j.received_at && j.received_at.substr(0, 10) === today).length;
    pendingJobs = all.filter((j) =>
      j.status_code !== 'delivered' && j.status_code !== 'cancelled' && j.status_code !== 'ready'
    ).length;
  } catch (e) {
    // module อาจยังไม่พร้อม
  }

  const stats = {
    totalUsers: User.count(),
    currentUser: req.session.user,
    jobStats,
    todayJobs,
    pendingJobs,
  };

  return res.render('dashboard/index', {
    title: 'หน้าหลัก',
    stats,
    flash: null,
  });
};