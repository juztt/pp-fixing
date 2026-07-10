/**
 * modules/repair/controllers/index.js
 * รวม controllers ทั้งหมดของโมดูล repair
 */

const jobController = require('./jobController');
const customerController = require('./customerController');
const trackController = require('./trackController');

module.exports = {
  jobController,
  customerController,
  trackController,
};
