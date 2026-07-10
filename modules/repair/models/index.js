/**
 * modules/repair/models/index.js
 * รวม models ทั้งหมดของโมดูล repair
 */

const Customer = require('./Customer');
const Job = require('./Job');
const JobStatus = require('./JobStatus');
const JobPhoto = require('./JobPhoto');
const JobStatusLog = require('./JobStatusLog');

module.exports = {
  Customer,
  Job,
  JobStatus,
  JobPhoto,
  JobStatusLog,
};
