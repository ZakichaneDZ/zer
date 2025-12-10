const express = require("express");
const router = express.Router();
const pool = require("../../db");

// ✅ GET all modules
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM modules');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

// ADD module
router.post('/add', async (req, res) => {
  const { codeModule, designationModule, coefficient, volumeHoraire, filiere } = req.body;

  if (!codeModule || !designationModule || !coefficient || !volumeHoraire || !filiere)
    return res.status(400).json({ error: 'Missing fields' });

  try {
    const [result] = await pool.query(
      `INSERT INTO modules (codeModule, designationModule, coefficient, volumeHoraire, filiere)
       VALUES (?, ?, ?, ?, ?)`,
      [codeModule, designationModule, coefficient, volumeHoraire, filiere]
    );
    res.status(201).json({ id: result.insertId, codeModule, designationModule, coefficient, volumeHoraire, filiere });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB insert error' });
  }
});

// UPDATE module
router.put('/:codeModule', async (req, res) => {
  const { codeModule } = req.params;
  const { designationModule, coefficient, volumeHoraire, filiere } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE modules 
       SET designationModule = ?, coefficient = ?, volumeHoraire = ?, filiere = ?
       WHERE codeModule = ?`,
      [designationModule, coefficient, volumeHoraire, filiere, codeModule]
    );

    if (result.affectedRows > 0) {
      res.json({ message: 'Updated successfully', affectedRows: result.affectedRows });
    } else {
      res.status(404).json({ error: 'Module not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB update error' });
  }
});
// ✅ DELETE a module
router.delete('/:codeModule', async (req, res) => {
  const { codeModule } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM modules WHERE codeModule = ?', [codeModule]);
    if (result.affectedRows > 0) {
      res.json({ message: 'Deleted successfully', affectedRows: result.affectedRows });
    } else {
      res.status(404).json({ error: 'Module not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB delete error' });
  }
});

module.exports = router;