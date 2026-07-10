/**
 * modules/repair/services/customerService.js
 * Business logic สำหรับจัดการลูกค้า
 *
 * กฎ:
 * - ห้ามเรียก req/res
 * - ใช้ Logger ในการบันทึก event
 * - คืน { success, data, errors } ให้ controller เอาไป render/redirect
 */

const { Customer } = require('../models');
const logger = require('../../../utils/logger');

/**
 * ดึงลูกค้าตาม id
 */
function getCustomer(id) {
  return Customer.findById(id);
}

/**
 * ค้นหาลูกค้า (q = ชื่อ/เบอร์โทร)
 */
function searchCustomers(q, limit) {
  return Customer.search({ q: q || '', limit: limit || 50 });
}

/**
 * ดึงลูกค้าทั้งหมด
 */
function listCustomers() {
  return Customer.findAll();
}

/**
 * สร้างลูกค้าใหม่ — validate + sanitize
 * คืน { customer, errors }
 */
function createCustomer({ name, phone, phone2, lineId, email, address, note }) {
  const errors = [];
  const trimmedName = name ? String(name).trim() : '';
  const trimmedPhone = phone ? String(phone).trim() : '';

  if (!trimmedName) errors.push('กรุณากรอกชื่อลูกค้า');
  if (!trimmedPhone) errors.push('กรุณากรอกเบอร์โทศัพท์');
  else if (trimmedPhone.length < 6) errors.push('เบอร์โทรต้องมีอย่างน้อย 6 หลัก');

  if (errors.length > 0) return { customer: null, errors };

  // ตรวจสอบเบอร์ซ้ำ
  const existing = Customer.findByPhone(trimmedPhone);
  if (existing) {
    return {
      customer: existing,
      errors: ['เบอร์โทรนี้มีลูกค้า "' + existing.name + '" ในระบบแล้ว — ใช้รายการเดิม'],
      isDuplicate: true,
    };
  }

  const customer = Customer.create({
    name: trimmedName,
    phone: trimmedPhone,
    phone2: phone2 ? String(phone2).trim() : null,
    lineId: lineId ? String(lineId).trim() : null,
    email: email ? String(email).trim() : null,
    address: address ? String(address).trim() : null,
    note: note ? String(note).trim() : null,
  });

  logger.info('สร้างลูกค้าใหม่', { customerId: customer.id, name: trimmedName });
  return { customer, errors: [] };
}

/**
 * แก้ไขลูกค้า
 */
function updateCustomer(id, { name, phone, phone2, lineId, email, address, note }) {
  const existing = Customer.findById(id);
  if (!existing) return { customer: null, errors: ['ไม่พบลูกค้า'] };

  const errors = [];
  const trimmedName = name ? String(name).trim() : '';
  const trimmedPhone = phone ? String(phone).trim() : '';
  if (!trimmedName) errors.push('กรุณากรอกชื่อลูกค้า');
  if (!trimmedPhone) errors.push('กรุณากรอกเบอร์โทศัพท์');
  if (errors.length > 0) return { customer: null, errors };

  // ถ้าเปลี่ยนเบอร์ → ตรวจสอบว่าเบอร์ใหม่ซ้ำกับคนอื่นไหม
  if (trimmedPhone !== existing.phone) {
    const dup = Customer.findByPhone(trimmedPhone);
    if (dup && dup.id !== existing.id) {
      return { customer: null, errors: ['เบอร์โทรนี้ถูกใช้โดยลูกค้าอื่นแล้ว'] };
    }
  }

  Customer.update(id, {
    name: trimmedName,
    phone: trimmedPhone,
    phone2: phone2 ? String(phone2).trim() : null,
    lineId: lineId ? String(lineId).trim() : null,
    email: email ? String(email).trim() : null,
    address: address ? String(address).trim() : null,
    note: note ? String(note).trim() : null,
  });

  const updated = Customer.findById(id);
  logger.info('แก้ไขข้อมูลลูกค้า', { customerId: id });
  return { customer: updated, errors: [] };
}

/**
 * ลบลูกค้า — ตรวจสอบก่อนว่าไม่มีใบรับซ่อมผูกอยู่
 */
function deleteCustomer(id) {
  const existing = Customer.findById(id);
  if (!existing) return { success: false, errors: ['ไม่พบลูกค้า'] };

  const jobsCount = Customer.countJobsByCustomer(id);
  if (jobsCount > 0) {
    return {
      success: false,
      errors: ['ไม่สามารถลบได้ — ลูกค้ารายนี้มีใบรับซ่อม ' + jobsCount + ' ใบในระบบ'],
    };
  }

  Customer.deleteById(id);
  logger.info('ลบลูกค้า', { customerId: id, name: existing.name });
  return { success: true, errors: [] };
}

/**
 * ค้นหาจากเบอร์โทร (ใช้บ่อยตอนรับเครื่องใหม่)
 */
function findCustomerByPhone(phone) {
  return Customer.findByPhone(phone);
}

module.exports = {
  listCustomers,
  getCustomer,
  searchCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  findCustomerByPhone,
};
