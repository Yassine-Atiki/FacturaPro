import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT, 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const verifyEmailConfig = async () => {
  try {
    await transporter.verify();
    console.log('✓ Configuration SMTP validée');
    return true;
  } catch (error) {
    console.error('✗ Erreur configuration SMTP:', error.message);
    return false;
  }
};

const getFactureEmailTemplate = ({ facture, client, parametres }) => {
  // Get société info if societe_id is provided
  const societe = facture.societe_id && parametres?.societes
    ? parametres.societes.find(s => s.id === facture.societe_id)
    : null;
  
  // Use société info if available, otherwise use parametres
  const companyInfo = societe || parametres || {};
  const entreprise = companyInfo.nom_entreprise || companyInfo.nom || 'FacturaPro';
  
  // Format proper dates - use date_creation as emission date
  const dateEmission = facture.date_creation ? new Date(facture.date_creation).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }) : 'Non spécifiée';
  
  // Calculate echeance date (30 days after creation if not specified)
  let dateEcheance = 'Non spécifiée';
  if (facture.date_creation) {
    const echeanceDate = new Date(facture.date_creation);
    echeanceDate.setDate(echeanceDate.getDate() + 30);
    dateEcheance = echeanceDate.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }
  
  // Format amounts properly - use correct field names
  const montantHT = (facture.total_ht || 0).toLocaleString('fr-FR', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });
  
  const montantTVA = (facture.tva || 0).toLocaleString('fr-FR', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });
  
  const montantTotal = (facture.total_ttc || 0).toLocaleString('fr-FR', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });
  
  const devise = facture.devise || 'MAD';
  
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Facture ${facture.numero}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #0f172a;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 20px;
    }
    .email-wrapper {
      max-width: 600px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.98);
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }
    .header {
      background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%);
      padding: 48px 40px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
    }
    .header-content {
      position: relative;
      z-index: 1;
    }
    .company-name {
      font-size: 32px;
      font-weight: 800;
      color: white;
      margin-bottom: 8px;
      letter-spacing: -0.5px;
    }
    .invoice-number {
      font-size: 18px;
      color: rgba(255, 255, 255, 0.95);
      font-weight: 600;
    }
    .content {
      padding: 48px 40px;
    }
    .greeting {
      font-size: 20px;
      font-weight: 600;
      color: #0f172a;
      margin-bottom: 16px;
    }
    .intro-text {
      font-size: 15px;
      color: #475569;
      line-height: 1.7;
      margin-bottom: 32px;
    }

    .invoice-card {
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 32px;
      border: 2px solid rgba(148, 163, 184, 0.1);
    }
    .invoice-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 0;
      border-bottom: 1px solid rgba(148, 163, 184, 0.15);
    }
    .invoice-row:last-child {
      border-bottom: none;
      margin-top: 16px;
      padding-top: 24px;
      border-top: 2px solid #14b8a6;
    }
    .invoice-label {
      font-size: 14px;
      color: #64748b;
      font-weight: 500;
    }
    .invoice-value {
      font-size: 15px;
      color: #0f172a;
      font-weight: 600;
    }
    .invoice-row:last-child .invoice-label {
      font-size: 18px;
      font-weight: 700;
      color: #14b8a6;
    }
    .invoice-row:last-child .invoice-value {
      font-size: 28px;
      font-weight: 800;
      color: #14b8a6;
    }
    .attachment-card {
      background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
      border: 2px solid #a7f3d0;
      border-radius: 16px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 32px;
    }
    .pdf-icon {
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%);
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      flex-shrink: 0;
      box-shadow: 0 8px 16px rgba(20, 184, 166, 0.3);
    }
    .attachment-info {
      flex: 1;
    }
    .attachment-title {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .attachment-subtitle {
      font-size: 13px;
      color: #059669;
      font-weight: 500;
    }
    .footer {
      background: linear-gradient(to bottom, #f8fafc 0%, #f1f5f9 100%);
      padding: 40px;
      text-align: center;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
    }

    .company-details {
      margin-bottom: 24px;
    }
    .company-details h3 {
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 12px;
    }
    .company-details p {
      font-size: 14px;
      color: #64748b;
      margin: 6px 0;
    }
    .footer-note {
      font-size: 13px;
      color: #94a3b8;
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid rgba(148, 163, 184, 0.2);
    }
    @media only screen and (max-width: 600px) {
      .email-wrapper { border-radius: 0; margin: 0; }
      .header, .content, .footer { padding: 32px 24px; }
      .company-name { font-size: 26px; }
      .invoice-row { flex-direction: column; align-items: flex-start; gap: 4px; }
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="header">
      <div class="header-content">
        <div class="company-name">${entreprise}</div>
        <div class="invoice-number">Facture n° ${facture.numero}</div>
      </div>
    </div>
    
    <div class="content">
      <div class="greeting">Bonjour ${client?.nom || 'Client'},</div>
      
      <p class="intro-text">
        Nous vous remercions pour votre confiance. Veuillez trouver ci-joint votre facture 
        <strong>${facture.numero}</strong> datée du <strong>${dateEmission}</strong>.
      </p>
      
      <div class="invoice-card">
        <div class="invoice-row">
          <span class="invoice-label">Numéro de facture</span>
          <span class="invoice-value">${facture.numero}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Date d'émission</span>
          <span class="invoice-value">${dateEmission}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Date d'échéance</span>
          <span class="invoice-value">${dateEcheance}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Total HT</span>
          <span class="invoice-value">${montantHT} ${devise}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">TVA</span>
          <span class="invoice-value">${montantTVA} ${devise}</span>
        </div>
        <div class="invoice-row">
          <span class="invoice-label">Montant Total TTC</span>
          <span class="invoice-value">${montantTotal} ${devise}</span>
        </div>
      </div>
      
      <div class="attachment-card">
        <div class="pdf-icon">📄</div>
        <div class="attachment-info">
          <div class="attachment-title">Facture-${facture.numero}.pdf</div>
          <div class="attachment-subtitle">Document PDF joint à cet email</div>
        </div>
      </div>
      
      <p class="intro-text">
        Pour toute question concernant cette facture, n'hésitez pas à nous contacter. 
        Nous restons à votre disposition.
      </p>
    </div>
    
    <div class="footer">
      <div class="company-details">
        <h3>${entreprise}</h3>
        ${companyInfo.adresse ? `<p>${companyInfo.adresse}</p>` : ''}
        ${companyInfo.telephone ? `<p>Tél: ${companyInfo.telephone}</p>` : ''}
        ${companyInfo.email ? `<p>Email: ${companyInfo.email}</p>` : ''}
      </div>
      
      <div class="footer-note">
        Cet email a été envoyé automatiquement par ${entreprise}.<br>
        Merci de ne pas répondre directement à cet email.
      </div>
    </div>
  </div>
</body>
</html>`.trim();
};

export const sendFactureEmail = async ({ facture, client, parametres, pdfBuffer, pdfFilename }) => {
  try {
    const emailTemplate = getFactureEmailTemplate({ facture, client, parametres });
    
    // Get société info for email sender
    const societe = facture.societe_id && parametres?.societes
      ? parametres.societes.find(s => s.id === facture.societe_id)
      : null;
    const companyInfo = societe || parametres || {};
    const entreprise = companyInfo.nom_entreprise || companyInfo.nom || 'FacturaPro';

    const mailOptions = {
      from: process.env.SMTP_FROM || `"${entreprise}" <${process.env.SMTP_USER}>`,
      to: client.email,
      subject: `Facture ${facture.numero} - ${entreprise}`,
      html: emailTemplate,
      attachments: [
        {
          filename: pdfFilename || `Facture-${facture.numero}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✓ Email envoyé: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('✗ Erreur envoi email:', error);
    throw error;
  }
};
