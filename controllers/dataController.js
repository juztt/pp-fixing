/**
 * controllers/dataController.js
 * Import / Export ข้อมูล JSON หรือ CSV
 */

const fs = require('fs');
const path = require('path');
const { dataService } = require('../services');

/**
 * GET /data — หน้าเลือก Import/Export
 */
exports.index = (req, res, next) => {
  try {
    const tables = dataService.listTables();
    return res.render('data/index', {
      title: 'นำเข้า/ส่งออกข้อมูล',
      tables,
      flash: null,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /data/export/:table?format=json|csv
 */
exports.exportData = (req, res, next) => {
  try {
    const { table } = req.params;
    const format = (req.query.format || 'json').toLowerCase();
    const tables = dataService.listTables();
    if (!tables.includes(table)) {
      return res.status(400).send('ไม่พบ table ที่ระบุ');
    }

    let content, contentType, ext;
    if (format === 'csv') {
      content = dataService.exportCsv(table);
      contentType = 'text/csv; charset=utf-8';
      ext = 'csv';
    } else {
      content = dataService.exportJson(table);
      contentType = 'application/json; charset=utf-8';
      ext = 'json';
    }

    const filename = `${table}-${Date.now()}.${ext}`;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(content);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /data/import/:table
 */
exports.importData = (req, res, next) => {
  try {
    const { table } = req.params;
    const tables = dataService.listTables();
    if (!tables.includes(table)) {
      return res.redirect('/data?error=' + encodeURIComponent('ไม่พบ table'));
    }
    if (!req.file) {
      return res.redirect('/data?error=' + encodeURIComponent('กรุณาเลือกไฟล์'));
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    let result;
    if (ext === '.json') {
      result = dataService.importJson(req.file.path, table);
    } else if (ext === '.csv') {
      result = dataService.importCsv(req.file.path, table);
    } else {
      return res.redirect('/data?error=' + encodeURIComponent('รองรับเฉพาะ .json และ .csv'));
    }

    // ลบไฟล์ temp
    try { fs.unlinkSync(req.file.path); } catch (e) {}

    return res.redirect('/data?imported=' + result.inserted);
  } catch (err) {
    if (req.file) try { fs.unlinkSync(req.file.path); } catch (e) {}
    return res.redirect('/data?error=' + encodeURIComponent(err.message));
  }
};