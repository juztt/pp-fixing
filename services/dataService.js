/**
 * services/dataService.js
 * Import / Export ข้อมูลเป็น JSON หรือ CSV
 */

const fs = require('fs');
const path = require('path');
const dbManager = require('../database');

function getDb() {
  return dbManager.getDb();
}

/**
 * Export ข้อมูลเป็น JSON
 */
function exportJson(table) {
  const data = getDb().prepare(`SELECT * FROM ${table}`).all();
  return JSON.stringify({ table, exported_at: new Date().toISOString(), data }, null, 2);
}

/**
 * Export ข้อมูลเป็น CSV
 */
function exportCsv(table) {
  const rows = getDb().prepare(`SELECT * FROM ${table}`).all();
  if (rows.length === 0) return '';

  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map(function (row) {
      return headers.map(function (h) {
        const v = row[h];
        if (v === null || v === undefined) return '';
        const s = String(v).replace(/"/g, '""');
        return /[,"\n]/.test(s) ? '"' + s + '"' : s;
      }).join(',');
    }),
  ].join('\n');
  return csv;
}

/**
 * Import ข้อมูลจาก JSON
 */
function importJson(filePath, table) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  const data = parsed.data || parsed;

  if (!Array.isArray(data)) {
    throw new Error('รูปแบบ JSON ไม่ถูกต้อง (ต้องเป็น array)');
  }

  if (data.length === 0) {
    return { inserted: 0 };
  }

  const cols = Object.keys(data[0]);
  const placeholders = cols.map(() => '?').join(',');
  const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${placeholders})`;

  const stmt = getDb().prepare(sql);
  const tx = getDb().transaction(() => {
    let inserted = 0;
    data.forEach((row) => {
      try {
        stmt.run(...cols.map((c) => row[c]));
        inserted++;
      } catch (e) {
        // skip duplicate
      }
    });
    return inserted;
  });

  const inserted = tx();
  return { inserted };
}

/**
 * Import ข้อมูลจาก CSV
 */
function importCsv(filePath, table) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());

  if (lines.length < 2) {
    throw new Error('ไฟล์ CSV ต้องมีอย่างน้อย 1 แถวข้อมูล');
  }

  const parseLine = function (line) {
    const result = [];
    let cur = '';
    let inQuote = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuote && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuote = !inQuote;
        }
      } else if (ch === ',' && !inQuote) {
        result.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    result.push(cur);
    return result;
  };

  const headers = parseLine(lines[0]);
  const placeholders = headers.map(() => '?').join(',');
  const sql = `INSERT INTO ${table} (${headers.join(',')}) VALUES (${placeholders})`;

  const stmt = getDb().prepare(sql);
  const tx = getDb().transaction(() => {
    let inserted = 0;
    for (let i = 1; i < lines.length; i++) {
      const values = parseLine(lines[i]);
      try {
        stmt.run(...values);
        inserted++;
      } catch (e) {
        // skip
      }
    }
    return inserted;
  });

  const inserted = tx();
  return { inserted };
}

/**
 * ดึงรายชื่อ table ทั้งหมด
 */
function listTables() {
  const rows = getDb()
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_%' ESCAPE '\\' ORDER BY name")
    .all();
  return rows.map((r) => r.name);
}

module.exports = {
  exportJson,
  exportCsv,
  importJson,
  importCsv,
  listTables,
};