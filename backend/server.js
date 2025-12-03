// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// API routes
app.use('/api/students', require('./routes/students'));
app.use('/api/sessions', require('./routes/sessions'));

// Serve index.html for all non-API routes (SPA support)
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/')) {
    res.sendFile(path.resolve(__dirname, '../frontend/index.html'));
  } else {
    next();
  }
});

app.listen(PORT, () => {
  console.log(`✅ سرور روی http://localhost:${PORT} دایر شد`);
});