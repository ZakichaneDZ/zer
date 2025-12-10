const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");

// Configure email transporter with your Gmail
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "khaddema.zakaria.10@gmail.com",
    pass: "bhubzcxlqehigkmd"
  }
});

// Send modules to teachers
router.post('/modules', async (req, res) => {
  const { teachers, modules } = req.body;

  console.log('Received request to send modules to teachers:', {
    teacherCount: teachers?.length,
    moduleCount: modules?.length
  });

  if (!teachers || !Array.isArray(teachers) || teachers.length === 0) {
    return res.status(400).json({ error: 'Aucun enseignant sélectionné' });
  }

  if (!modules || !Array.isArray(modules) || modules.length === 0) {
    return res.status(400).json({ error: 'Aucun module à envoyer' });
  }

  try {
    // Create HTML table for modules
    const modulesTable = `
      <div style="margin: 20px 0;">
        <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif;">
          <thead>
            <tr style="background-color: #4CAF50; color: white;">
              <th style="padding: 12px; text-align: left;">Code Module</th>
              <th style="padding: 12px; text-align: left;">Désignation</th>
              <th style="padding: 12px; text-align: center;">Coefficient</th>
              <th style="padding: 12px; text-align: center;">Volume Horaire</th>
              <th style="padding: 12px; text-align: center;">Filière</th>
            </tr>
          </thead>
          <tbody>
            ${modules.map((module, index) => `
              <tr style="${index % 2 === 0 ? 'background-color: #f9f9f9;' : ''}">
                <td style="padding: 10px; border: 1px solid #ddd;">${module.codeModule || 'N/A'}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${module.designationModule || 'N/A'}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${module.coefficient || 'N/A'}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${module.volumeHoraire || 'N/A'}</td>
                <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${module.filiere || 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    const mailOptions = {
      from: '"Administration Université" <khaddema.zakaria.10@gmail.com>',
      to: teachers.join(', '),
      subject: '📚 Liste des Modules - Université',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
          <div style="background-color: #4CAF50; color: white; padding: 20px; text-align: center;">
            <h1 style="margin: 0;">Université</h1>
            <p style="margin: 5px 0 0 0;">Liste des Modules</p>
          </div>
          
          <div style="padding: 20px;">
            <h2 style="color: #333;">Cher(s) enseignant(s),</h2>
            <p>Voici la liste mise à jour des modules pour l'année académique :</p>
            
            ${modulesTable}
            
            <p style="margin-top: 30px; color: #666;">
              <strong>Nombre total de modules :</strong> ${modules.length}
            </p>
            
            <div style="margin-top: 30px; padding: 15px; background-color: #f8f9fa; border-left: 4px solid #4CAF50;">
              <p style="margin: 0;">Cordialement,<br>
              <strong>Service Administratif</strong><br>
              Université<br>
              Email: khaddema.zakaria.10@gmail.com</p>
            </div>
          </div>
        </div>
      `
    };

    console.log('Sending email to:', teachers);
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully:', info.messageId);
    
    res.json({ 
      message: `Liste des modules envoyée à ${teachers.length} enseignant(s) avec succès`,
      recipients: teachers,
      messageId: info.messageId
    });

  } catch (error) {
    console.error('Erreur envoi email:', error);
    res.status(500).json({ 
      error: 'Erreur lors de l\'envoi des emails',
      details: error.message 
    });
  }
});

// Test email route
router.post('/test', async (req, res) => {
  try {
    const mailOptions = {
      from: '"Test Université" <khaddema.zakaria.10@gmail.com>',
      to: 'khaddema.zakaria.10@gmail.com',
      subject: 'Test Email Configuration',
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>Test réussi !</h2>
          <p>Votre configuration email fonctionne correctement.</p>
          <p>Date: ${new Date().toLocaleString()}</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    res.json({ message: 'Test email sent successfully', messageId: info.messageId });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ error: 'Test email failed', details: error.message });
  }
});

module.exports = router;