/**
 * controllers/logController.js
 * ดู log ไฟล์
 */

const { logService } = require('../services');

/**
 * GET /logs — หน้าดู log
 */
exports.index = (req, res, next) => {
  try {
    const filters = {
      file: req.query.file || '',
      level: req.query.level || '',
      search: req.query.search || '',
      limit: parseInt(req.query.limit, 10) || 200,
    };

    const files = logService.listLogFiles();
    let entries = [];
    let currentFile = null;

    if (filters.file && files.includes(filters.file)) {
      currentFile = filters.file;
      entries = logService.readLog(filters.file, filters);
    } else if (files.length > 0) {
      // เปิดไฟล์ล่าสุด
      currentFile = files[0];
      entries = logService.readLog(currentFile, filters);
    }

    const filesInfo = files.map((f) => ({
      name: f,
      size: logService.getLogSize(f),
    }));

    return res.render('log/index', {
      title: 'Log ระบบ',
      files: filesInfo,
      currentFile,
      entries,
      filters,
      flash: null,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /logs/clear — ลบ log ทั้งหมด
 */
exports.clear = (req, res) => {
  logService.clearAll();
  return res.redirect('/logs?cleared=1');
};

/**
 * POST /logs/delete — ลบไฟล์ log
 */
exports.delete = (req, res) => {
  const { file } = req.body || {};
  if (file) logService.deleteLog(file);
  return res.redirect('/logs?deleted=1');
};