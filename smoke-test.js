// Smoke test — ตรวจสอบ routes หลังแต่ละรอบ
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const COOKIE = path.join(process.env.TEMP, 'pp-smoke-cookies.txt');

function clearCookie() {
  try { fs.unlinkSync(COOKIE); } catch (e) {}
}

function login() {
  const out = execSync(
    'curl.exe -s -c "' + COOKIE + '" -X POST "http://localhost:3000/login" -H "Content-Type: application/x-www-form-urlencoded" -d "username=admin&password=admin123" -o NUL -w "%{http_code}"',
    { timeout: 10000, windowsHide: true }
  );
  return parseInt(String(out).trim());
}

function getStatus(route) {
  const out = execSync(
    'curl.exe -s -b "' + COOKIE + '" -o NUL -w "%{http_code}" "http://localhost:3000' + route + '"',
    { timeout: 10000, windowsHide: true }
  );
  return parseInt(String(out).trim());
}

let allPass = 0, allFail = 0;
function check(label, route, expected) {
  const s = getStatus(route);
  const ok = s === expected;
  console.log((ok ? 'OK   ' : 'FAIL ') + ' ' + s + '  ' + label + ' (' + route + ')');
  if (ok) allPass++; else allFail++;
}

clearCookie();
console.log('Login: ' + login() + '\n');

console.log('=== Public ===');
check('Health', '/health', 200);
check('Login (logged in -> redirect)', '/login', 302);
check('Home (logged in -> redirect)', '/', 302);

console.log('\n=== Authenticated (any role) ===');
check('Dashboard', '/dashboard', 200);
check('Settings', '/settings', 200);

console.log('\n=== Admin only ===');
check('Users', '/users', 200);
check('Users new', '/users/new', 200);
check('Data', '/data', 200);
check('Data export', '/data/export/users', 200);
check('Upload', '/upload', 200);
check('Backup', '/backup', 200);
check('Logs', '/logs', 200);

console.log('\n--- Summary: ' + allPass + ' passed, ' + allFail + ' failed ---');
process.exit(allFail > 0 ? 1 : 0);
