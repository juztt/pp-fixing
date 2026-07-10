/**
 * controllers/uploadController.js
 * ทดสอบ file upload
 */

const fs = require('fs');
const path = require('path');
const config = require('../config');

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

/**
 * GET /upload — หน้าทดสอบ upload
 */
exports.index = (req, res) => {
  // ดึงรายชื่อไฟล์ที่ upload แล้ว
  const images = [];
  const files = [];

  const imagesDir = path.join(UPLOAD_DIR, 'images');
  const filesDir = path.join(UPLOAD_DIR, 'files');

  if (fs.existsSync(imagesDir)) {
    fs.readdirSync(imagesDir).forEach((f) => {
      const stat = fs.statSync(path.join(imagesDir, f));
      images.push({
        name: f,
        url: '/uploads/images/' + f,
        size: stat.size,
        modified: stat.mtime,
      });
    });
  }
  if (fs.existsSync(filesDir)) {
    fs.readdirSync(filesDir).forEach((f) => {
      const stat = fs.statSync(path.join(filesDir, f));
      files.push({
        name: f,
        size: stat.size,
        modified: stat.mtime,
      });
    });
  }

  return res.render('upload/index', {
    title: 'อัปโหลดไฟล์',
    images: images.sort((a, b) => b.modified - a.modified),
    files: files.sort((a, b) => b.modified - a.modified),
    flash: null,
  });
};

/**
 * POST /upload/image — อัปโหลดรูปภาพ
 */
exports.uploadImage = (req, res) => {
  if (!req.file) {
    return res.redirect('/upload?error=' + encodeURIComponent('กรุณาเลือกรูปภาพ'));
  }
  return res.redirect('/upload?uploaded=' + encodeURIComponent(req.file.filename));
};

/**
 * POST /upload/file — อัปโหลดไฟล์ทั่วไป
 */
exports.uploadFile = (req, res) => {
  if (!req.file) {
    return res.redirect('/upload?error=' + encodeURIComponent('กรุณาเลือกไฟล์'));
  }
  return res.redirect('/upload?uploaded=' + encodeURIComponent(req.file.filename));
};