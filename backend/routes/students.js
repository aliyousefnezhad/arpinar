// backend/routes/students.js
const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../models/Student');

router.post('/', (req, res) => {
  try {
    const { nationalId, ...data } = req.body;
    if (!nationalId) return res.status(400).json({ error: 'کد ملی ضروری است' });

    const db = readDB();
    const attendance = Array(data.sessionCount).fill(null).map((_, i) => ({
      attended: null,
      date: null
    }));

    db.students[nationalId] = { nationalId, ...data, attendance };
    writeDB(db);
    res.json({ success: true, nationalId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:nationalId', (req, res) => {
  try {
    const db = readDB();
    const { nationalId } = req.params;
    const student = db.students[nationalId];
    if (!student) return res.status(404).json({ error: 'هنرجو یافت نشد' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:nationalId', (req, res) => {
  try {
    const db = readDB();
    const { nationalId } = req.params;
    if (!db.students[nationalId]) {
      return res.status(404).json({ error: 'هنرجو یافت نشد' });
    }
    delete db.students[nationalId];
    writeDB(db);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;