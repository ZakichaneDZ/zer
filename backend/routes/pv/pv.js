const express = require("express");
const router = express.Router();
const pool = require("../../db");

// ✅ Get PV (Procès-Verbal) for a specific filière
router.get("/:filiere", async (req, res) => {
  const { filiere } = req.params;

  try {
    // 🧮 Calculate each student's average
    const [rows] = await pool.query(
      `
      SELECT 
        s.number AS number,
        s.name AS name,
        ROUND(SUM(n.Note * n.coefficient) / SUM(n.coefficient), 2) AS moyenne
      FROM students s
      JOIN Notes n ON s.number = n.NumEtudiant
      WHERE s.filiere = ?
      GROUP BY s.number, s.name
      ORDER BY moyenne DESC
      `,
      [filiere]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "Aucun étudiant trouvé pour cette filière" });

    // 🧾 Calculate overall statistics
    const moyennes = rows.map((r) => Number(r.moyenne));
    const moyenneGeneral = (
      moyennes.reduce((a, b) => a + b, 0) / moyennes.length
    ).toFixed(2);
    const moyenneMin = Math.min(...moyennes).toFixed(2);
    const moyenneMax = Math.max(...moyennes).toFixed(2);

    res.json({
      students: rows,
      moyenneGeneral,
      moyenneMin,
      moyenneMax,
    });
  } catch (error) {
    console.error("Erreur PV:", error);
    res.status(500).json({ error: "Erreur lors de la récupération du PV" });
  }
});

module.exports = router;
