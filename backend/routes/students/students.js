const express = require("express");
const router = express.Router();
const multer = require('multer');
const path = require('path');
const pool = require('../../db');

// ---------------- Multer ----------------
const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, '..', '..', 'uploads')),
  filename: (req, file, cb) =>
    cb(null, Date.now() + '-' + file.originalname)
});

const upload = multer({ storage });

// ---------------- GET all students ----------------
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT number, civilite, name, email, address, postal, localite, 
              pays, platforms, application, codePays, nationalite, 
              image, sports, filiere 
       FROM students`
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// ---------------- GET one student ----------------
router.get('/:number', async (req, res) => {
  try {
    const { number } = req.params;
    const [rows] = await pool.query('SELECT * FROM students WHERE number = ?', [number]);
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// ---------------- POST new student ----------------
router.post('/', upload.single('image'), async (req, res) => {
  const {
    number, civilite, name, email, address, postal, localite, pays,
    platforms, application, codePays, nationalite, sports, filiere
  } = req.body;

  const image = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const platformsStr = Array.isArray(platforms) ? platforms.join(', ') : '';

    const [result] = await pool.query(
      `INSERT INTO students 
      (number, civilite, name, email, address, postal, localite, pays,
       platforms, application, codePays, nationalite, image, sports, filiere)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        number, civilite, name, email, address, postal, localite,
        pays, platformsStr, application, codePays, nationalite,
        image, sports, filiere
      ]
    );

    res.json({ message: "Student added", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// ---------------- UPDATE student ----------------
router.put('/:number', upload.single('image'), async (req, res) => {
  const { number } = req.params;
  const {
    civilite, name, email, address, postal, localite, pays,
    platforms, application, codePays, nationalite, sports, filiere
  } = req.body;

  const image = req.file ? `/uploads/${req.file.filename}` : req.body.image || null;

  try {
    const platformsStr = Array.isArray(platforms) ? platforms.join(', ') : platforms || '';

    const [result] = await pool.query(
      `UPDATE students SET 
        civilite=?, name=?, email=?, address=?, postal=?, localite=?, pays=?, 
        platforms=?, application=?, codePays=?, nationalite=?, image=?, 
        sports=?, filiere=? 
       WHERE number=?`,
      [
        civilite, name, email, address, postal, localite, pays,
        platformsStr, application, codePays, nationalite,
        image, sports, filiere, number
      ]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Not found' });

    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// ---------------- DELETE student ----------------
router.delete('/:number', async (req, res) => {
  try {
    const { number } = req.params;
    const [result] = await pool.query('DELETE FROM students WHERE number = ?', [number]);

    if (result.affectedRows === 0)
      return res.status(404).json({ error: 'Not found' });

    res.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

module.exports = router;
