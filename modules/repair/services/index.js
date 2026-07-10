/**
 * modules/repair/services/index.js
 * รวม services ทั้งหมดของโมดูล repair
 */

const customerService = require('./customerService');
const jobService = require('./jobService');
const trackService = require('./trackService');

module.exports = {
  customerService,
  jobService,
  trackService,
};
