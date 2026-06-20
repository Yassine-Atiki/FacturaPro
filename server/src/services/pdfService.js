import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const getFactureHTML = ({ facture, client, parametres, societe }) => {
  const montantHT = facture.montant_ht?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const montantTVA = facture.montant_tva?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const montantTotal = facture.montant_total?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const devise = facture.devise || 'MAD';

  const logoPath = parametres?.logo_path 
    ? `file:///${path.join(__dirname, '../../uploads', parametres.logo_path.replace(/\\/g, '/')).replace(/\\/g, '/')}`
    : null;

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #1e293b;
      padding: 40px;
      font-size: 14px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 3px solid #14b8a6;
    }
    .logo-section {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .logo {
      width: 80px;
      height: 80px;
      object-fit: contain;
    }
    .company-info h1 {
      font-size: 24px;
      color: #14b8a6;
      margin-bottom: 8px;
    }
    .company-info p {
      font-size: 12px;
      color: #64748b;
      line-height: 1.6;
    }
    .facture-title {
      text-align: right;
    }
    .facture-title h2 {
      font-size: 32px;
      color: #14b8a6;
      margin-bottom: 8px;
    }
    .facture-title p {
      font-size: 13px;
      color: #64748b;
    }
    .parties {
      display: flex;
      justify-content: space-between;
      margin-bottom: 40px;
    }
    .partie {
      width: 48%;
      background: #f8fafc;
      padding: 20px;
      border-radius: 8px;
    }
    .partie h3 {
      font-size: 12px;
      color: #14b8a6;
      text-transform: uppercase;
      margin-bottom: 12px;
      letter-spacing: 0.5px;
    }
    .partie p {
      font-size: 13px;
      line-height: 1.6;
      color: #475569;
    }
    .partie strong {
      color: #1e293b;
      font-weight: 600;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    thead {
      background: #14b8a6;
      color: white;
    }
    th {
      padding: 12px;
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    th.text-right, td.text-right {
      text-align: right;
    }
    tbody tr {
      border-bottom: 1px solid #e2e8f0;
    }
    tbody tr:hover {
      background: #f8fafc;
    }
    td {
      padding: 12px;
      font-size: 13px;
      color: #475569;
    }
    .totals {
      margin-left: auto;
      width: 300px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
    }
    .total-row.final {
      border-top: 2px solid #14b8a6;
      margin-top: 8px;
      padding-top: 12px;
      font-size: 18px;
      font-weight: 700;
      color: #14b8a6;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      font-size: 11px;
      color: #94a3b8;
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo-section">
      ${logoPath ? `<img src="${logoPath}" alt="Logo" class="logo">` : ''}
      <div class="company-info">
        <h1>${societe?.nom || parametres?.nom_entreprise || 'FacturaPro'}</h1>
        <p>${societe?.adresse || parametres?.adresse || ''}</p>
        <p>${societe?.email || parametres?.email || ''}</p>
        <p>${societe?.telephone || parametres?.telephone || ''}</p>
      </div>
    </div>
    <div class="facture-title">
      <h2>FACTURE</h2>
      <p><strong>N° ${facture.numero}</strong></p>
      <p>Date: ${new Date(facture.date_emission).toLocaleDateString('fr-FR')}</p>
      <p>Échéance: ${new Date(facture.date_echeance).toLocaleDateString('fr-FR')}</p>
    </div>
  </div>
  <div class="parties">
    <div class="partie">
      <h3>Facturé à</h3>
      <p><strong>${client?.nom || ''}</strong></p>
      <p>${client?.adresse || ''}</p>
      <p>${client?.email || ''}</p>
      <p>${client?.telephone || ''}</p>
    </div>
    <div class="partie">
      <h3>Informations</h3>
      <p><strong>Statut:</strong> ${facture.statut_validation || 'En attente'}</p>
      <p><strong>Mode de paiement:</strong> ${facture.mode_paiement || 'Non spécifié'}</p>
      ${facture.notes ? `<p><strong>Notes:</strong> ${facture.notes}</p>` : ''}
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Qté</th>
        <th class="text-right">P.U.</th>
        <th class="text-right">Remise</th>
        <th class="text-right">TVA</th>
        <th class="text-right">Total HT</th>
      </tr>
    </thead>
    <tbody>
      ${facture.lignes?.map(ligne => `
        <tr>
          <td>${ligne.description || ''}</td>
          <td>${ligne.quantite || 0}</td>
          <td class="text-right">${(ligne.prix_unitaire || 0).toFixed(2)}</td>
          <td class="text-right">${ligne.remise || 0}%</td>
          <td class="text-right">${ligne.tva || 0}%</td>
          <td class="text-right">${(ligne.total_ht || 0).toFixed(2)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
  <div class="totals">
    <div class="total-row">
      <span>Total HT:</span>
      <span><strong>${montantHT} ${devise}</strong></span>
    </div>
    <div class="total-row">
      <span>TVA:</span>
      <span><strong>${montantTVA} ${devise}</strong></span>
    </div>
    <div class="total-row final">
      <span>Total TTC:</span>
      <span>${montantTotal} ${devise}</span>
    </div>
  </div>
  <div class="footer">
    <p>${societe?.nom || parametres?.nom_entreprise || 'FacturaPro'} - ${societe?.email || parametres?.email || ''}</p>
    <p>Merci pour votre confiance</p>
  </div>
</body>
</html>`.trim();
};

export const generateFacturePDF = async ({ facture, client, parametres, societe }) => {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    const html = getFactureHTML({ facture, client, parametres, societe });
    
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' },
    });

    await browser.close();
    return pdfBuffer;
  } catch (error) {
    if (browser) await browser.close();
    throw error;
  }
};
