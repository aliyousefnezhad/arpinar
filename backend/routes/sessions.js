// backend/routes/sessions.js
const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../models/Student');

router.put('/', (req, res) => {
  try {
    const { nationalId, sessionIndex, attended, sessionDate } = req.body;
    const db = readDB();
    const student = db.students[nationalId];
    if (!student) return res.status(404).json({ error: 'هنرجو یافت نشد' });

    if (sessionIndex < 0 || sessionIndex >= student.attendance.length) {
      return res.status(400).json({ error: 'شماره جلسه خارج از محدوده است' });
    }

    student.attendance[sessionIndex] = { attended, date: sessionDate };
    writeDB(db);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;