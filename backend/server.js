require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect(err => {
  if (err) {
    console.error('❌ Database connection failed:', err);
  } else {
    console.log('✅ Connected to MySQL (XAMPP)');
  }
});

// ✅ CONTACT FORM ENDPOINT
app.post('/api/contact', (req, res) => {
  const { full_name, country, email, phone, job_title, company, message, isHuman } = req.body;

  if (!isHuman) return res.json({ ok: false, error: 'Please confirm you’re not a robot' });

  const sql = `
    INSERT INTO contacts (full_name, country, email, phone, job_title, company, message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [full_name, country, email, phone, job_title, company, message], (err, result) => {
    if (err) {
      console.error('❌ DB Insert Error:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
    res.json({ ok: true, id: result.insertId });
  });
});

// ✅ CAREER FORM ENDPOINT (with resume upload)
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Endpoint for Career form
app.post('/api/career', upload.single('resume'), (req, res) => {
  const { full_name, country, email, phone, job_title, company, message, isHuman } = req.body;
  const resume = req.file ? req.file.filename : null;

  if (!isHuman) return res.json({ ok: false, error: 'Please confirm you’re not a robot' });

  const sql = `
    INSERT INTO career (full_name, country, email, phone, job_title, company, message, resume)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [full_name, country, email, phone, job_title, company, message, resume], (err, result) => {
    if (err) {
      console.error('❌ DB Insert Error:', err);
      return res.status(500).json({ ok: false, error: err.message });
    }
    res.json({ ok: true, id: result.insertId });
  });
});

// ✅ Server listen
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
