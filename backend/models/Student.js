// backend/models/Student.js
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, '../database/db.json');

// اطمینان از وجود پوشه
if (!fs.existsSync(path.dirname(dbPath))) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

// اگر فایل وجود نداشت، یک فایل خالی بساز
if (!fs.existsSync(dbPath)) {
  fs.writeFileSync(dbPath, JSON.stringify({ students: {}, sessions: {} }, null, 2));
}

// خواندن داده‌ها
function readDB() {
  const data = fs.readFileSync(dbPath, 'utf8');
  return JSON.parse(data);
}

// نوشتن داده‌ها
function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

module.exports = { readDB, writeDB };