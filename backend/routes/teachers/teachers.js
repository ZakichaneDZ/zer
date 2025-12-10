const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const pool = require("../../db"); // Adjust if needed

// ----------------- Multer setup -----------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// ----------------- GET all teachers -----------------
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, number, name, civilite, address, birthDay, birthPlace,
              postal, localite, pays, codePays, nationalite, grade, email, image
       FROM teachers`
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /teachers error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ----------------- GET teacher by ID -----------------
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM teachers WHERE id = ?", [id]);
    if (rows.length === 0)
      return res.status(404).json({ error: "Teacher not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("GET /teachers/:id error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ----------------- POST new teacher -----------------
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const {
      number,
      name,
      civilite,
      address,
      birthDay,
      birthPlace,
      postal,
      localite,
      pays,
      codePays,
      nationalite,
      grade,
      email,
    } = req.body;

    const image = req.file ? `/uploads/${req.file.filename}` : null;

    // Check required fields
    if (!number || !name || !civilite)
      return res.status(400).json({
        error: "number, name, and civilite are required fields",
      });

    const [result] = await pool.query(
      `INSERT INTO teachers 
        (number, name, civilite, address, birthDay, birthPlace, postal, localite, 
         pays, codePays, nationalite, grade, email, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        number,
        name,
        civilite,
        address,
        birthDay,
        birthPlace,
        postal,
        localite,
        pays,
        codePays,
        nationalite,
        grade,
        email,
        image,
      ]
    );

    res.status(201).json({
      id: result.insertId,
      number,
      name,
      civilite,
      address,
      birthDay,
      birthPlace,
      postal,
      localite,
      pays,
      codePays,
      nationalite,
      grade,
      email,
      image,
    });
  } catch (err) {
    console.error("POST /teachers error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ----------------- PUT (update teacher) -----------------
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      number,
      name,
      civilite,
      address,
      birthDay,
      birthPlace,
      postal,
      localite,
      pays,
      codePays,
      nationalite,
      grade,
      email,
    } = req.body;

    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image || null;

    const [result] = await pool.query(
      `UPDATE teachers 
       SET number = ?, name = ?, civilite = ?, address = ?, birthDay = ?, 
           birthPlace = ?, postal = ?, localite = ?, pays = ?, codePays = ?, 
           nationalite = ?, grade = ?, email = ?, image = ?
       WHERE id = ?`,
      [
        number,
        name,
        civilite,
        address,
        birthDay,
        birthPlace,
        postal,
        localite,
        pays,
        codePays,
        nationalite,
        grade,
        email,
        image,
        id,
      ]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Teacher not found" });

    res.json({ message: "Teacher updated successfully" });
  } catch (err) {
    console.error("PUT /teachers/:id error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ----------------- DELETE teacher -----------------
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query("DELETE FROM teachers WHERE id = ?", [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Teacher not found" });

    res.json({ message: "Teacher deleted successfully" });
  } catch (err) {
    console.error("DELETE /teachers/:id error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;