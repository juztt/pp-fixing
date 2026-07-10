/**
 * modules/repair/controllers/trackController.js
 * Controller สำหรับหน้าติดตามงาน (PUBLIC — ไม่ต้อง login)
 *
 * ใช้ token เป็น secret แทน user authentication
 */

const { trackService } = require('../services');

/**
 * GET /track/:token — หน้าติดตามงานสำหรับลูกค้า
 */
exports.view = (req, res, next) => {
  try {
    const data = trackService.getTrackData(req.params.token);
    if (!data) {
      return res.status(404).render('errors/404', {
        title: 'ไม่พบใบงาน',
        message: 'ไม่พบใบงานนี้',
        description: 'ลิงก์อาจหมดอายุหรือไม่ถูกต้อง',
      });
    }
    return res.render('track', {
      title: 'ติดตามงานซ่อม ' + data.job.job_no,
      data,
      layout: false, // ไม่ใช้ layout เต็ม — ใช้ standalone
    });
  } catch (err) {
    return next(err);
  }
};
