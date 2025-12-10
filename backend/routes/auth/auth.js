const express = require("express");
const router = express.Router();
const pool = require("../../db");
const bcrypt = require("bcrypt");

// ✅ REGISTER
router.post("/register", async (req, res) => {
  const { email, mdp, role } = req.body;

  if (!email || !mdp || !role)
    return res.status(400).json({ error: "Missing fields" });

  const hashedMdp = await bcrypt.hash(mdp, 10);

  try {
    await pool.query(
      "INSERT INTO auth_users (email, mdp, role) VALUES (?, ?, ?)",
      [email, hashedMdp, role]
    );
    res.status(201).json({ message: "User created ✅" });
  } catch (err) {
    res.status(500).json({ error: "DB error", details: err });
  }
});

// ✅ LOGIN
router.post("/login", async (req, res) => {
  const { email, mdp } = req.body;

  const [rows] = await pool.query(
    "SELECT * FROM auth_users WHERE email = ?",
    [email]
  );

  if (rows.length === 0)
    return res.status(404).json({ error: "User not found" });

  const user = rows[0];

  const isValid = await bcrypt.compare(mdp, user.mdp);
  if (!isValid) return res.status(401).json({ error: "Wrong password" });

  res.json({ email: user.email, role: user.role });
});


// ✅ get user using rool
router.get("/list/:role", async (req, res) => {
  const { role } = req.params;

  if (!["Admin", "User"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id, email, role FROM auth_users WHERE role = ?",
      [role]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la récupération" });
  }
});

// ✅ Delet user
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM auth_users WHERE id = ?", [id]);
    res.json({ message: "Utilisateur supprimé ✅", affectedRows: result.affectedRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la suppression" });
  }
});


module.exports = router;
