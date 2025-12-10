const express = require("express");
const router = express.Router();
const pool = require("../../db"); // mysql2 pool

//--------------------------------------------------
// 1) GET STUDENT BY NUMBER (with email)
//--------------------------------------------------
router.get("/students/:number", async (req, res) => {
  const { number } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT number, civilite, name, filiere, email, image 
       FROM students 
       WHERE number = ?`,
      [number]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "Étudiant introuvable" });

    const student = rows[0];

    // Prefix full URL if image is relative
    if (student.image && !student.image.startsWith("http")) {
      const imgPath = student.image.startsWith("/") ? student.image : `/${student.image}`;
      student.image = `${req.protocol}://${req.get("host")}${imgPath}`;
    }

    res.json(student);

  } catch (error) {
    console.error("Error student:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

//--------------------------------------------------
// 2) GET MODULES BY FILIERE
//--------------------------------------------------
router.get("/modules/:filiere", async (req, res) => {
  const { filiere } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT codeModule, designationModule, coefficient 
       FROM modules 
       WHERE filiere = ?`,
      [filiere]
    );

    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur DB modules" });
  }
});

//--------------------------------------------------
// 3) GET ALL MODULES
//--------------------------------------------------
router.get("/modules", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT codeModule, designationModule, coefficient, filiere FROM modules"
    );
    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "DB modules error" });
  }
});

//--------------------------------------------------
// 4) ADD NOTE
//--------------------------------------------------
router.post("/add", async (req, res) => {
  const {
    studentNumber,
    filiere,
    moduleName,
    codeModule,
    coefficient,
    note
  } = req.body;

  if (
    !studentNumber || !filiere || !moduleName ||
    !codeModule || coefficient === undefined || note === undefined
  ) {
    return res.status(400).json({ error: "Champs manquants" });
  }

  try {
    const [exists] = await pool.query(
      "SELECT * FROM notes WHERE NumEtudiant = ? AND codeModule = ?",
      [studentNumber, codeModule]
    );

    if (exists.length > 0)
      return res.status(400).json({ error: "La note pour ce module existe déjà" });

    await pool.query(
      `INSERT INTO notes (NumEtudiant, Filiere, NomModule, codeModule, coefficient, Note)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [studentNumber, filiere, moduleName, codeModule, coefficient, note]
    );

    res.json({ message: "Note ajoutée" });

  } catch (error) {
    console.error("Add note error:", error);
    res.status(500).json({ error: "Erreur DB" });
  }
});

//--------------------------------------------------
// 5) EDIT NOTE
//--------------------------------------------------
router.put("/:codeModule", async (req, res) => {
  const { codeModule } = req.params;
  const { note, studentNumber } = req.body;

  if (!note && note !== 0 || !studentNumber)
    return res.status(400).json({ error: "Champs manquants" });

  try {
    const [result] = await pool.query(
      "UPDATE notes SET Note = ? WHERE codeModule = ? AND NumEtudiant = ?",
      [note, codeModule, studentNumber]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Note introuvable" });

    res.json({ message: "Note modifiée" });

  } catch (error) {
    console.error("Edit note:", error);
    res.status(500).json({ error: "Erreur DB" });
  }
});

//--------------------------------------------------
// 6) DELETE NOTE
//--------------------------------------------------
router.delete("/:codeModule", async (req, res) => {
  const { codeModule } = req.params;
  const studentNumber = req.body.studentNumber;

  if (!studentNumber)
    return res.status(400).json({ error: "Numéro étudiant requis" });

  try {
    const [result] = await pool.query(
      "DELETE FROM notes WHERE codeModule = ? AND NumEtudiant = ?",
      [codeModule, studentNumber]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Note introuvable" });

    res.json({ message: "Note supprimée" });

  } catch (error) {
    console.error("Delete note:", error);
    res.status(500).json({ error: "Erreur DB" });
  }
});

//--------------------------------------------------
// 7) GET ALL NOTES FOR ONE STUDENT
//--------------------------------------------------
router.get("/student/:number", async (req, res) => {
  const { number } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT codeModule, NomModule, Note 
       FROM notes 
       WHERE NumEtudiant = ?`,
      [number]
    );

    res.json(rows);

  } catch (error) {
    console.error("Get notes:", error);
    res.status(500).json({ error: "Erreur DB" });
  }
});

//--------------------------------------------------
// 8) BULLETIN (UPDATED - INCLUDES NOTES)
//--------------------------------------------------
router.get("/bulletin/:number", async (req, res) => {
  const { number } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT n.codeModule, n.NomModule, n.Note, m.coefficient
       FROM notes n
       JOIN modules m ON n.codeModule = m.codeModule
       WHERE n.NumEtudiant = ?`,
      [number]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "Aucune note trouvée" });

    const totalCoef = rows.reduce((a, b) => a + Number(b.coefficient), 0);
    const totalWeighted = rows.reduce((a, b) =>
      a + Number(b.coefficient) * Number(b.Note), 0);
    const average = (totalWeighted / totalCoef).toFixed(2);

    // Return both the calculated values AND the notes list
    res.json({ 
      totalCoef, 
      totalWeighted, 
      average,
      notes: rows // Include the actual notes data
    });

  } catch (error) {
    console.error("Bulletin error:", error);
    res.status(500).json({ error: "Erreur DB" });
  }
});

module.exports = router;