const express = require("express");
const router = express.Router();
const pool = require("../../db");

// ✅ Route: Get student count by gender

// GET sexe statistics
router.get("/sexe", async (req, res) => {
  const filiere = req.query.filiere;

  try {
    let sql = `
      SELECT civilite AS sexe, COUNT(*) AS nombre
      FROM students
    `;

    const params = [];

    if (filiere) {
      sql += " WHERE filiere = ?";
      params.push(filiere);
    }

    sql += " GROUP BY civilite";

    const [rows] = await pool.query(sql, params);
    res.json(rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});
router.get("/platforms", async (req, res) => {
  const filiere = req.query.filiere;

  try {
    let sql = `
      SELECT platforms
      FROM students
    `;

    const params = [];

    if (filiere) {
      sql += " WHERE filiere = ?";
      params.push(filiere);
    }

    const [rows] = await pool.query(sql, params);

    const counts = {};

    rows.forEach(r => {
      if (!r.platforms) return;

      const pl = r.platforms.split(",").map(p => p.trim());

      pl.forEach(p => {
        counts[p] = (counts[p] || 0) + 1;
      });
    });

    const formatted = Object.keys(counts).map(key => ({
      platform: key,
      count: counts[key]
    }));

    res.json(formatted);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});


// ✅ Get Users and Admins count
router.get("/roles", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT role, COUNT(*) AS count
      FROM auth_users
      GROUP BY role
    `);

    // Example output: [ { role: 'Admin', count: 2 }, { role: 'User', count: 5 } ]
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la récupération des statistiques des rôles" });
  }
});

module.exports = router;
