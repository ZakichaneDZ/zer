const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");
const pool = require("../../db");

// Use the same email configuration as your mail.js
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "khaddema.zakaria.10@gmail.com",
    pass: "bhubzcxlqehigkmd" // Your app password
  }
});

// POST - Send PV to all teachers
router.post("/send", async (req, res) => {
  try {
    const { filiere, students, stats } = req.body;

    if (!filiere || !students || !stats) {
      return res.status(400).json({ 
        error: "Données manquantes: filière, étudiants ou statistiques" 
      });
    }

    // Get all teachers' emails
    const [teachers] = await pool.query(
      "SELECT email FROM teachers WHERE email IS NOT NULL AND email != ''"
    );

    if (teachers.length === 0) {
      return res.status(404).json({ 
        error: "Aucun enseignant avec email trouvé dans la base de données" 
      });
    }

    const teacherEmails = teachers.map(t => t.email);

    // Create HTML content for the email
    const studentRows = students.map(student => `
      <tr>
        <td style="border: 1px solid #ddd; padding: 8px;">${student.number}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${student.name}</td>
        <td style="border: 1px solid #ddd; padding: 8px; text-align: center; font-weight: bold;">${student.moyenne}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>PV - ${filiere}</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 800px; margin: 0 auto; padding: 20px; }
            .header { background: #f8f9fa; padding: 20px; border-radius: 5px; margin-bottom: 20px; text-align: center; }
            .stats { background: #e8f4fd; padding: 15px; border-radius: 5px; margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background: #007bff; color: white; padding: 12px; text-align: left; }
            td { padding: 10px; border: 1px solid #ddd; }
            tr:nth-child(even) { background: #f9f9f9; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📋 Procès-Verbal des Notes</h1>
              <h2>Filière: ${filiere}</h2>
              <p>Date d'émission: ${new Date().toLocaleDateString('fr-FR')}</p>
            </div>

            <div class="stats">
              <h3>📊 Statistiques de la Filière</h3>
              <p><strong>Moyenne Générale:</strong> ${stats.moyenneGeneral}</p>
              <p><strong>Moyenne Minimum:</strong> ${stats.moyenneMin}</p>
              <p><strong>Moyenne Maximum:</strong> ${stats.moyenneMax}</p>
            </div>

            <h3>📝 Liste des Étudiants</h3>
            <table>
              <thead>
                <tr>
                  <th>Numéro</th>
                  <th>Nom</th>
                  <th>Moyenne Générale</th>
                </tr>
              </thead>
              <tbody>
                ${studentRows}
              </tbody>
            </table>

            <div class="footer">
              <p><em>Ce procès-verbal a été généré automatiquement par le système de gestion académique.</em></p>
              <p><strong>Nombre total d'étudiants:</strong> ${students.length}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Text version for email clients that don't support HTML
    const textContent = `
Procès-Verbal des Notes - Filière: ${filiere}
Date: ${new Date().toLocaleDateString('fr-FR')}

Statistiques:
- Moyenne Générale: ${stats.moyenneGeneral}
- Moyenne Minimum: ${stats.moyenneMin}
- Moyenne Maximum: ${stats.moyenneMax}

Liste des étudiants:
${students.map(s => `${s.number} - ${s.name}: ${s.moyenne}`).join('\n')}

Total étudiants: ${students.length}

Ce PV a été généré automatiquement par le système de gestion académique.
    `;

    // Send email to each teacher individually
    let successCount = 0;
    let errorCount = 0;

    for (const teacherEmail of teacherEmails) {
      try {
        const mailOptions = {
          from: '"Système Gestion Académique" <khaddema.zakaria.10@gmail.com>',
          to: teacherEmail,
          subject: `Procès-Verbal - Filière ${filiere} - ${new Date().toLocaleDateString('fr-FR')}`,
          text: textContent,
          html: htmlContent,
        };

        await transporter.sendMail(mailOptions);
        successCount++;
        console.log(`Email sent successfully to: ${teacherEmail}`);
      } catch (emailError) {
        errorCount++;
        console.error(`Failed to send email to ${teacherEmail}:`, emailError);
      }
    }

    res.json({ 
      message: `PV envoyé avec succès à ${successCount} enseignant(s)`,
      success: successCount,
      errors: errorCount,
      total: teachers.length
    });

  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email:", error);
    res.status(500).json({ 
      error: "Erreur lors de l'envoi de l'email",
      details: error.message 
    });
  }
});

// GET - Test email configuration
router.get("/test", async (req, res) => {
  try {
    const mailOptions = {
      from: '"Système Gestion Académique" <khaddema.zakaria.10@gmail.com>',
      to: "khaddema.zakaria.10@gmail.com",
      subject: "Test d'envoi d'email - Système PV",
      text: "Ceci est un email de test pour vérifier la configuration du système PV.",
      html: "<h1>Test Réussi</h1><p>Ceci est un email de test pour vérifier la configuration du système PV.</p>"
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: "Email de test envoyé avec succès" });
  } catch (error) {
    res.status(500).json({ error: "Erreur test email: " + error.message });
  }
});

// GET - Test teacher emails
router.get("/test-teachers", async (req, res) => {
  try {
    const [teachers] = await pool.query(
      "SELECT name, email FROM teachers WHERE email IS NOT NULL AND email != ''"
    );
    
    res.json({ 
      total: teachers.length,
      teachers: teachers 
    });
  } catch (error) {
    res.status(500).json({ error: "Erreur: " + error.message });
  }
});

module.exports = router;