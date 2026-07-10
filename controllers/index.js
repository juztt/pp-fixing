/**
 * controllers/index.js
 * รวม controllers ทั้งหมด
 */

const homeController = require('./homeController');
const authController = require('./authController');
const dashboardController = require('./dashboardController');
const settingController = require('./settingController');
const userController = require('./userController');
const backupController = require('./backupController');
const dataController = require('./dataController');
const uploadController = require('./uploadController');
const logController = require('./logController');

module.exports = {
  homeController,
  authController,
  dashboardController,
  settingController,
  userController,
  backupController,
  dataController,
  uploadController,
  logController,
};