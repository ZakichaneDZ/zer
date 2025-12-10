const express = require("express");
const router = express.Router();
const fs = require("fs").promises;
const path = require("path");
const nodemailer = require("nodemailer");


// =============================
// SEND STATISTICS EMAIL
// =============================
router.post("/send-statistics", async (req, res) => {
  try {
    const { email, filiere, charts } = req.body;

    console.log("📧 Received email request for:", email);
    console.log("📊 Charts received:", Object.keys(charts || {}).filter(key => charts[key]));

    if (!email) {
      return res.status(400).json({ 
        success: false,
        message: "L'adresse email est requise" 
      });
    }

    if (!charts || Object.keys(charts).length === 0) {
      return res.status(400).json({ 
        success: false,
        message: "Aucun graphique à envoyer" 
      });
    }

    // Count valid charts
    const validCharts = Object.values(charts).filter(chart => 
      chart && chart.startsWith('data:image')
    );
    
    if (validCharts.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: "Aucun graphique valide n'a été capturé" 
      });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "khaddema.zakaria.10@gmail.com",
        pass: "bhubzcxlqehigkmd"
      }
    });

    // Prepare attachments
    const attachments = [];
    const chartCids = {};

    // Process each chart and convert to attachment
    const chartTypes = [
      { key: 'sexeBar', name: 'Sexe-Barres' },
      { key: 'sexePie', name: 'Sexe-Secteurs' },
      { key: 'platformBar', name: 'Platform-Barres' },
      { key: 'platformPie', name: 'Platform-Secteurs' },
      { key: 'rolesBar', name: 'Roles-Barres' },
      { key: 'rolesPie', name: 'Roles-Secteurs' }
    ];

    chartTypes.forEach((chart, index) => {
      if (charts[chart.key] && charts[chart.key].startsWith('data:image/jpeg')) {
        const cid = `chart-${index}`;
        chartCids[chart.key] = cid;
        
        // Extract base64 data
        const base64Data = charts[chart.key].replace(/^data:image\/jpeg;base64,/, '');
        
        attachments.push({
          filename: `${chart.name}.jpg`,
          content: base64Data,
          encoding: 'base64',
          cid: cid,
          contentType: 'image/jpeg'
        });
        
        console.log(`✅ Prepared attachment: ${chart.name}`);
      } else if (charts[chart.key]) {
        console.log(`❌ Invalid chart data for ${chart.key}`);
      }
    });

    console.log(`📎 Prepared ${attachments.length} attachments`);

    // HTML Email Template with embedded images
    const htmlEmail = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Statistiques des Étudiants</title>
        <style>
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            max-width: 900px; 
            margin: 0 auto; 
            padding: 20px;
            background-color: #f8f9fa;
          }
          .container {
            background: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          }
          .header { 
            text-align: center; 
            border-bottom: 3px solid #4CAF50; 
            padding-bottom: 20px; 
            margin-bottom: 30px; 
          }
          .info-box { 
            background: #e8f5e8; 
            padding: 20px; 
            border-radius: 8px; 
            border-left: 4px solid #4CAF50; 
            margin-bottom: 30px;
            font-size: 16px;
          }
          .chart-section { 
            margin-bottom: 50px; 
            page-break-inside: avoid; 
            padding: 20px;
            background: #fafafa;
            border-radius: 8px;
            border: 1px solid #e0e0e0;
          }
          .chart-row { 
            display: flex; 
            flex-wrap: wrap; 
            justify-content: space-around; 
            gap: 30px; 
            margin-top: 20px; 
          }
          .chart-container { 
            text-align: center; 
            flex: 1; 
            min-width: 300px; 
          }
          .chart-image { 
            max-width: 100%; 
            height: auto; 
            border: 2px solid #ddd; 
            border-radius: 8px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .chart-title {
            color: #2c3e50;
            margin-bottom: 15px;
            font-size: 18px;
            font-weight: bold;
          }
          .footer { 
            text-align: center; 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 2px solid #ddd; 
            color: #666;
            font-size: 14px;
          }
          h1 { color: #2c3e50; margin: 0; }
          h2 { color: #34495e; text-align: center; }
          .no-chart { 
            color: #7f8c8d; 
            font-style: italic; 
            padding: 40px;
            background: #ecf0f1;
            border-radius: 5px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📊 Statistiques des Étudiants & Utilisateurs</h1>
          </div>

          <div class="info-box">
            <p style="margin: 8px 0;"><strong>📧 Destinataire :</strong> ${email}</p>
            <p style="margin: 8px 0;"><strong>🎓 Filière :</strong> ${filiere || "Toutes les filières"}</p>
            <p style="margin: 8px 0;"><strong>📅 Date de génération :</strong> ${new Date().toLocaleDateString("fr-FR", { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
            <p style="margin: 8px 0;"><strong>📈 Graphiques inclus :</strong> ${attachments.length}/6</p>
          </div>

          <!-- Sexe Statistics -->
          <div class="chart-section">
            <h2>Répartition des Étudiants par Sexe</h2>
            <div class="chart-row">
              <div class="chart-container">
                <div class="chart-title">Diagramme en Barres</div>
                ${chartCids.sexeBar ? 
                  `<img src="cid:${chartCids.sexeBar}" class="chart-image" alt="Diagramme en barres - Répartition par sexe" />` 
                  : '<div class="no-chart">Graphique non disponible</div>'
                }
              </div>
              <div class="chart-container">
                <div class="chart-title">Diagramme en Secteurs</div>
                ${chartCids.sexePie ? 
                  `<img src="cid:${chartCids.sexePie}" class="chart-image" alt="Diagramme en secteurs - Répartition par sexe" />` 
                  : '<div class="no-chart">Graphique non disponible</div>'
                }
              </div>
            </div>
          </div>

          <!-- Platform Statistics -->
          <div class="chart-section">
            <h2>Répartition des Étudiants par Plateformes</h2>
            <div class="chart-row">
              <div class="chart-container">
                <div class="chart-title">Diagramme en Barres</div>
                ${chartCids.platformBar ? 
                  `<img src="cid:${chartCids.platformBar}" class="chart-image" alt="Diagramme en barres - Plateformes" />` 
                  : '<div class="no-chart">Graphique non disponible</div>'
                }
              </div>
              <div class="chart-container">
                <div class="chart-title">Diagramme en Secteurs</div>
                ${chartCids.platformPie ? 
                  `<img src="cid:${chartCids.platformPie}" class="chart-image" alt="Diagramme en secteurs - Plateformes" />` 
                  : '<div class="no-chart">Graphique non disponible</div>'
                }
              </div>
            </div>
          </div>

          <!-- Roles Statistics -->
          <div class="chart-section">
            <h2>Répartition des Utilisateurs (Admin / User)</h2>
            <div class="chart-row">
              <div class="chart-container">
                <div class="chart-title">Diagramme en Barres</div>
                ${chartCids.rolesBar ? 
                  `<img src="cid:${chartCids.rolesBar}" class="chart-image" alt="Diagramme en barres - Rôles utilisateurs" />` 
                  : '<div class="no-chart">Graphique non disponible</div>'
                }
              </div>
              <div class="chart-container">
                <div class="chart-title">Diagramme en Secteurs</div>
                ${chartCids.rolesPie ? 
                  `<img src="cid:${chartCids.rolesPie}" class="chart-image" alt="Diagramme en secteurs - Rôles utilisateurs" />` 
                  : '<div class="no-chart">Graphique non disponible</div>'
                }
              </div>
            </div>
          </div>

          <div class="footer">
            <p><strong>Email généré automatiquement</strong></p>
            <p>Système de Statistiques - ${new Date().getFullYear()}</p>
            <p>${new Date().toLocaleString("fr-FR")}</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email with attachments
    const mailOptions = {
      from: {
        name: "Système de Statistiques",
        address: "khaddema.zakaria.10@gmail.com"
      },
      to: email,
      subject: `📊 Statistiques des Étudiants - ${filiere || "Toutes filières"}`,
      html: htmlEmail,
      attachments: attachments,
      text: `Statistiques des étudiants pour la filière: ${filiere || "Toutes filières"}. 
             ${attachments.length} graphiques inclus. 
             Veuillez consulter la version HTML de cet email pour voir les graphiques.`
    };

    console.log("🚀 Sending email...");
    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully:", result.messageId);
    
    res.json({ 
      success: true,
      message: `Email envoyé avec ${attachments.length} graphiques!` 
    });

  } catch (err) {
    console.error("❌ Mail error:", err);
    res.status(500).json({ 
      success: false,
      message: "Erreur lors de l'envoi de l'email", 
      error: err.message 
    });
  }
});

//--------------------------------------------------
// SEND EMAIL (FAKE AND REAL)
//--------------------------------------------------
router.post("/send", async (req, res) => {
  const {
    email,
    studentName,
    studentNumber,
    filiere,
    bulletin,
    real = false
  } = req.body;

  // Validate required fields
  if (!email || !studentName || !bulletin) {
    return res.status(400).json({ 
      error: "Données manquantes pour l'envoi d'email" 
    });
  }

  try {
    if (real) {
      // REAL EMAIL IMPLEMENTATION
      // Configure your transporter with your email credentials
      const transporter = nodemailer.createTransport({
        service: 'gmail', // or your email service
        auth: {
          user: process.env.EMAIL_USER, // Add to .env file
          pass: process.env.EMAIL_PASS  // Add to .env file (use app password for Gmail)
        }
      });

      const htmlContent = generateEmailTemplate(studentName, studentNumber, filiere, bulletin);

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: `Bulletin de Notes - ${studentName}`,
        html: htmlContent
      };

      await transporter.sendMail(mailOptions);
      
      console.log(`📧 EMAIL ENVOYÉ (RÉEL) à: ${email}`);
      console.log(`Étudiant: ${studentName} (${studentNumber})`);
      console.log(`Filière: ${filiere}`);
      console.log(`Moyenne: ${bulletin.average}`);
      
      return res.json({ 
        message: `Email réel envoyé avec succès à ${email}`,
        details: {
          to: email,
          student: studentName,
          average: bulletin.average
        }
      });
    } else {
      // FAKE EMAIL - Save to file system
      const outputDir = "/home/zakichane/mailoutput";
      
      // Create directory if it doesn't exist
      try {
        await fs.mkdir(outputDir, { recursive: true });
      } catch (err) {
        console.error("Error creating directory:", err);
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `bulletin_${studentNumber}_${timestamp}.html`;
      const filePath = path.join(outputDir, filename);

      // Generate HTML content
      const htmlContent = generateEmailTemplate(studentName, studentNumber, filiere, bulletin);

      // Write to file
      await fs.writeFile(filePath, htmlContent, 'utf8');
      
      console.log(`✉️ EMAIL FAKE enregistré dans: ${filePath}`);
      console.log(`Étudiant: ${studentName} (${studentNumber})`);
      console.log(`Filière: ${filiere}`);
      console.log(`Moyenne: ${bulletin.average}`);
      console.log(`Notes:`, bulletin.notes);
      
      return res.json({ 
        message: "Email fake enregistré avec succès",
        details: {
          to: email,
          student: studentName,
          average: bulletin.average,
          totalNotes: bulletin.notes ? bulletin.notes.length : 0,
          filePath: filePath
        }
      });
    }
  } catch (error) {
    console.error("Erreur envoi email:", error);
    return res.status(500).json({ 
      error: "Erreur lors de l'envoi de l'email",
      details: error.message 
    });
  }
});

// Helper function to generate email HTML template
function generateEmailTemplate(studentName, studentNumber, filiere, bulletin) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { 
      font-family: Arial, sans-serif; 
      margin: 0;
      padding: 0;
      background-color: #f4f4f4;
    }
    .container {
      max-width: 800px;
      margin: 20px auto;
      background: white;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .header { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px; 
      text-align: center; 
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
    }
    .content { 
      padding: 30px; 
    }
    .info-section {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 5px;
      margin-bottom: 20px;
    }
    .info-section p {
      margin: 8px 0;
      font-size: 16px;
    }
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin: 20px 0; 
    }
    th, td { 
      border: 1px solid #ddd; 
      padding: 12px; 
      text-align: left; 
    }
    th { 
      background-color: #667eea; 
      color: white;
      font-weight: bold;
    }
    tr:nth-child(even) {
      background-color: #f9f9f9;
    }
    .summary { 
      background: #e8f4fd; 
      padding: 20px; 
      border-radius: 8px; 
      border-left: 4px solid #2c7be5;
    }
    .summary p {
      margin: 10px 0;
      font-size: 16px;
    }
    .average {
      font-size: 24px;
      color: #2c7be5;
      font-weight: bold;
    }
    .footer {
      text-align: center;
      padding: 20px;
      color: #666;
      font-size: 14px;
      border-top: 1px solid #eee;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📘 Bulletin de Notes</h1>
      <p style="margin: 10px 0 0 0;">Relevé des résultats académiques</p>
    </div>
    
    <div class="content">
      <div class="info-section">
        <p><strong>👤 Nom de l'étudiant:</strong> ${studentName}</p>
        <p><strong>🔢 Numéro étudiant:</strong> ${studentNumber}</p>
        <p><strong>📚 Filière:</strong> ${filiere}</p>
        <p><strong>📅 Date:</strong> ${new Date().toLocaleDateString('fr-FR', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</p>
      </div>
      
      <h3 style="color: #333; border-bottom: 2px solid #667eea; padding-bottom: 10px;">
        📊 Détail des notes:
      </h3>
      <table>
        <thead>
          <tr>
            <th>Module</th>
            <th style="text-align: center;">Coefficient</th>
            <th style="text-align: center;">Note</th>
            <th style="text-align: center;">Note × Coef</th>
          </tr>
        </thead>
        <tbody>
          ${bulletin.notes ? bulletin.notes.map(note => `
            <tr>
              <td>${note.NomModule}</td>
              <td style="text-align: center;">${note.coefficient}</td>
              <td style="text-align: center;">${note.Note}/20</td>
              <td style="text-align: center;">${(note.Note * note.coefficient).toFixed(2)}</td>
            </tr>
          `).join('') : '<tr><td colspan="4" style="text-align: center;">Aucune note disponible</td></tr>'}
        </tbody>
      </table>
      
      <div class="summary">
        <h3 style="margin-top: 0; color: #333;">📈 Résumé:</h3>
        <p><strong>Total des coefficients:</strong> ${bulletin.totalCoef}</p>
        <p><strong>Total pondéré:</strong> ${bulletin.totalWeighted}</p>
        <p><strong>Moyenne générale:</strong> <span class="average">${bulletin.average}/20</span></p>
        ${parseFloat(bulletin.average) >= 10 
          ? '<p style="color: green; font-weight: bold;">✅ Résultat: ADMIS</p>' 
          : '<p style="color: red; font-weight: bold;">❌ Résultat: NON ADMIS</p>'}
      </div>
    </div>
    
    <div class="footer">
      <p>Ce document a été généré automatiquement</p>
      <p>© ${new Date().getFullYear()} - Système de Gestion des Notes</p>
    </div>
  </div>
</body>
</html>
  `;
}

module.exports = router;