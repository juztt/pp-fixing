/**
 * services/index.js
 * รวม services ทั้งหมด
 */

const authService = require('./authService');
const settingService = require('./settingService');
const userService = require('./userService');
const backupService = require('./backupService');
const dataService = require('./dataService');
const logService = require('./logService');

module.exports = {
  authService,
  settingService,
  userService,
  backupService,
  dataService,
  logService,
};