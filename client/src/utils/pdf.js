import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { formatCurrencyPdf, formatDate, METHODE_LABELS } from './facturation';
import { loadImageAsDataUrl, getImageFormat } from './imageLoader';
import { getCompanyLogoUrl } from './assets';

const BLACK = [0, 0, 0];
const WHITE = [255, 255, 255];
const MARGIN = 20;
const PAGE_W = 210;
const CONTENT_W = PAGE_W - MARGIN * 2;

const setBlack = (doc) => doc.setTextColor(...BLACK);
const setDrawBlack = (doc, width = 0.3) => {
  doc.setDrawColor(...BLACK);
  doc.setLineWidth(width);
};

const drawHLine = (doc, y, x1 = MARGIN, x2 = PAGE_W - MARGIN) => {
  setDrawBlack(doc);
  doc.line(x1, y, x2, y);
};

const drawSectionLabel = (doc, label, x, y) => {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setBlack(doc);
  doc.text(label.toUpperCase(), x, y);
};

const drawText = (doc, text, x, y, { size = 10, bold = false, align } = {}) => {
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setFontSize(size);
  setBlack(doc);
  doc.text(text || '—', x, y, align ? { align } : undefined);
};

const wrapText = (doc, text, maxWidth) => doc.splitTextToSize(text || '', maxWidth);

export const generateFacturePDF = async (facture, parametres = {}) => {
  const doc = new jsPDF();
  const client = facture.client_id;
  
  // Get société info if societe_id is provided
  const societe = facture.societe_id && parametres.societes
    ? parametres.societes.find(s => s.id === facture.societe_id)
    : null;
  
  // Use société info if available, otherwise use parametres
  const companyInfo = societe || parametres;
  
  const logoDataUrl = await loadImageAsDataUrl(getCompanyLogoUrl(parametres));

  let y = 18;
  const rightCol = PAGE_W - MARGIN;

  // —— En-tête : logo (couleurs) + émetteur ——
  const logoSize = 28;
  let companyX = MARGIN;

  if (logoDataUrl) {
    doc.addImage(logoDataUrl, getImageFormat(logoDataUrl), MARGIN, y - 4, logoSize, logoSize);
    companyX = MARGIN + logoSize + 8;
  }

  drawText(doc, companyInfo.nom_entreprise || companyInfo.nom || 'FacturaPro', companyX, y + 2, { size: 14, bold: true });
  y += 8;

  const companyLines = [
    companyInfo.adresse,
    [companyInfo.telephone, companyInfo.email].filter(Boolean).join(' · '),
  ].filter(Boolean);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setBlack(doc);
  companyLines.forEach((line) => {
    wrapText(doc, line, 95).forEach((part) => {
      doc.text(part, companyX, y);
      y += 4.5;
    });
  });

  // —— Bloc FACTURE (droite) ——
  drawText(doc, 'FACTURE', rightCol, 20, { size: 22, bold: true, align: 'right' });
  drawText(doc, `N° ${facture.numero}`, rightCol, 30, { size: 10, align: 'right' });
  drawText(doc, `Date : ${formatDate(facture.date_creation)}`, rightCol, 36, { size: 9, align: 'right' });
  drawText(doc, `Devise : ${facture.devise}`, rightCol, 42, { size: 9, align: 'right' });

  y = Math.max(y, 48) + 6;
  drawHLine(doc, y);
  y += 10;

  // —— Client & détails ——
  const colMid = MARGIN + CONTENT_W / 2 + 5;

  drawSectionLabel(doc, 'Facturé à', MARGIN, y);
  drawSectionLabel(doc, 'Détails', colMid, y);
  y += 6;

  let clientY = y;
  drawText(doc, client?.nom, MARGIN, clientY, { bold: true });
  clientY += 5;
  if (client?.email) {
    drawText(doc, client.email, MARGIN, clientY);
    clientY += 5;
  }
  if (client?.adresse) {
    wrapText(doc, client.adresse, 80).forEach((part) => {
      drawText(doc, part, MARGIN, clientY);
      clientY += 4.5;
    });
  }

  let detailY = y;
  drawText(doc, `Méthode : ${METHODE_LABELS[facture.methode_facturation] || facture.methode_facturation}`, colMid, detailY);
  detailY += 5;
  if (facture.statut) {
    const statutLabel = { en_attente: 'En attente', payee: 'Payée', rejetee: 'Rejetée' }[facture.statut] || facture.statut;
    drawText(doc, `Statut : ${statutLabel}`, colMid, detailY);
    detailY += 5;
  }

  y = Math.max(clientY, detailY) + 8;
  drawHLine(doc, y);
  y += 4;

  // —— Tableau articles ——
  const tableData = facture.articles.map((a) => [
    a.designation,
    String(a.quantite),
    formatCurrencyPdf(a.prix_unitaire, facture.devise),
    a.remise ? `${a.remise}%` : '-',
    formatCurrencyPdf(a.quantite * a.prix_unitaire * (1 - (a.remise || 0) / 100), facture.devise),
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN, right: MARGIN },
    head: [['Désignation', 'Qté', 'Prix unit.', 'Remise', 'Total']],
    body: tableData,
    theme: 'plain',
    headStyles: {
      fillColor: BLACK,
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: { top: 4, bottom: 4, left: 3, right: 3 },
    },
    bodyStyles: {
      fontSize: 9,
      textColor: BLACK,
      cellPadding: { top: 3.5, bottom: 3.5, left: 3, right: 3 },
    },
    alternateRowStyles: { fillColor: WHITE },
    styles: {
      lineColor: BLACK,
      lineWidth: 0.2,
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: 72 },
      1: { halign: 'center', cellWidth: 14 },
      2: { halign: 'right', cellWidth: 28 },
      3: { halign: 'center', cellWidth: 20 },
      4: { halign: 'right', cellWidth: 28 },
    },
  });

  y = doc.lastAutoTable.finalY + 12;
  const totalsX = 125;
  const amountX = rightCol;

  const addTotalLine = (label, amount, { bold = false, gap = 7 } = {}) => {
    drawText(doc, label, totalsX, y, { size: 10, bold });
    drawText(doc, amount, amountX, y, { size: 10, bold, align: 'right' });
    y += gap;
  };

  addTotalLine('Total HT', formatCurrencyPdf(facture.total_ht, facture.devise));

  if (facture.calcul_detail?.remise_globale_montant) {
    addTotalLine('Remise globale', `-${formatCurrencyPdf(facture.calcul_detail.remise_globale_montant, facture.devise)}`);
  }

  if (facture.calcul_detail?.tva_detail?.length) {
    facture.calcul_detail.tva_detail.forEach((t) => {
      addTotalLine(`TVA ${t.taux}%`, formatCurrencyPdf(t.montant, facture.devise));
    });
  } else {
    addTotalLine('TVA', formatCurrencyPdf(facture.tva, facture.devise));
  }

  y += 2;
  drawHLine(doc, y, totalsX - 5, amountX);
  y += 6;
  addTotalLine('TOTAL TTC', formatCurrencyPdf(facture.total_ttc, facture.devise), { bold: true, gap: 0 });

  y += 18;
  drawHLine(doc, y);
  y += 10;

  // —— Signature numérique & vérification ——
  const sigBoxW = 75;
  const sigBoxH = 32;
  const qrSize = 28;

  drawSectionLabel(doc, 'Signature numérique', MARGIN, y);

  const qrX = rightCol - qrSize;
  drawSectionLabel(doc, 'Vérification', qrX, y);
  y += 5;

  setDrawBlack(doc, 0.4);
  doc.rect(MARGIN, y, sigBoxW, sigBoxH);

  if (facture.signature) {
    doc.addImage(facture.signature, 'PNG', MARGIN + 2, y + 2, sigBoxW - 4, sigBoxH - 4);
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    setBlack(doc);
    doc.text('Document non signé', MARGIN + 4, y + sigBoxH / 2 + 2);
  }

  const verifyUrl = `${window.location.origin}/verify/${facture.numero}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 120, margin: 0, color: { dark: '#000000', light: '#FFFFFF' } });
  doc.addImage(qrDataUrl, 'PNG', qrX, y, qrSize, qrSize);

  const sigInfoY = y + sigBoxH + 6;
  if (facture.signature) {
    drawText(doc, `Signé le ${formatDate(facture.date_creation)}`, MARGIN, sigInfoY, { size: 8 });
  }
  drawText(doc, 'Scanner pour vérifier', qrX, sigInfoY, { size: 8 });

  // —— Pied de page ——
  const footerY = 285;
  drawHLine(doc, footerY - 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setBlack(doc);
  const footer = [
    companyInfo.nom_entreprise || companyInfo.nom,
    companyInfo.adresse,
    companyInfo.email,
  ].filter(Boolean).join(' · ');
  doc.text(footer, PAGE_W / 2, footerY, { align: 'center' });

  doc.save(`${facture.numero}.pdf`);
};

export const exportFacturesExcel = (factures) => {
  import('xlsx').then((XLSX) => {
    const rows = factures.map((f) => ({
      Numéro: f.numero,
      Client: f.client_id?.nom || '',
      Date: formatDate(f.date_creation),
      'Total HT': f.total_ht,
      TVA: f.tva,
      'Total TTC': f.total_ttc,
      Devise: f.devise,
      Statut: f.statut,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Factures');
    XLSX.writeFile(wb, `factures_${new Date().toISOString().slice(0, 10)}.xlsx`);
  });
};

// Generate PDF without downloading (for email)
export const generateFacturePDFBuffer = async (facture, parametres = {}) => {
  try {
    console.log('📄 Début génération PDF...');
    const doc = new jsPDF();
    const client = facture.client_id;
    
    // Get société info if societe_id is provided
    const societe = facture.societe_id && parametres.societes
      ? parametres.societes.find(s => s.id === facture.societe_id)
      : null;
    
    // Use société info if available, otherwise use parametres
    const companyInfo = societe || parametres;
    
    console.log('🖼️ Chargement du logo...');
    const logoDataUrl = await loadImageAsDataUrl(getCompanyLogoUrl(parametres));
    
    console.log('✏️ Génération du contenu PDF...');
    let y = 18;
    const rightCol = PAGE_W - MARGIN;

    // —— En-tête : logo + émetteur ——
    const logoSize = 28;
    let companyX = MARGIN;

    if (logoDataUrl) {
      try {
        doc.addImage(logoDataUrl, getImageFormat(logoDataUrl), MARGIN, y - 4, logoSize, logoSize);
        companyX = MARGIN + logoSize + 8;
      } catch (err) {
        console.warn('⚠️ Erreur logo, continuons sans:', err);
      }
    }

  drawText(doc, companyInfo.nom_entreprise || companyInfo.nom || 'FacturaPro', companyX, y + 2, { size: 14, bold: true });
  y += 8;

  const companyLines = [
    companyInfo.adresse,
    [companyInfo.telephone, companyInfo.email].filter(Boolean).join(' · '),
  ].filter(Boolean);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setBlack(doc);
  companyLines.forEach((line) => {
    wrapText(doc, line, 95).forEach((part) => {
      doc.text(part, companyX, y);
      y += 4.5;
    });
  });

  // —— Bloc FACTURE (droite) ——
  drawText(doc, 'FACTURE', rightCol, 20, { size: 22, bold: true, align: 'right' });
  drawText(doc, `N° ${facture.numero}`, rightCol, 30, { size: 10, align: 'right' });
  drawText(doc, `Date : ${formatDate(facture.date_creation)}`, rightCol, 36, { size: 9, align: 'right' });
  drawText(doc, `Devise : ${facture.devise}`, rightCol, 42, { size: 9, align: 'right' });

  y = Math.max(y, 48) + 6;
  drawHLine(doc, y);
  y += 10;

  // —— Client & détails ——
  const colMid = MARGIN + CONTENT_W / 2 + 5;

  drawSectionLabel(doc, 'Facturé à', MARGIN, y);
  drawSectionLabel(doc, 'Détails', colMid, y);
  y += 6;

  let clientY = y;
  drawText(doc, client?.nom, MARGIN, clientY, { bold: true });
  clientY += 5;
  if (client?.email) {
    drawText(doc, client.email, MARGIN, clientY);
    clientY += 5;
  }
  if (client?.adresse) {
    wrapText(doc, client.adresse, 80).forEach((part) => {
      drawText(doc, part, MARGIN, clientY);
      clientY += 4.5;
    });
  }

  let detailY = y;
  drawText(doc, `Méthode : ${METHODE_LABELS[facture.methode_facturation] || facture.methode_facturation}`, colMid, detailY);
  detailY += 5;
  if (facture.statut) {
    const statutLabel = { en_attente: 'En attente', payee: 'Payée', rejetee: 'Rejetée' }[facture.statut] || facture.statut;
    drawText(doc, `Statut : ${statutLabel}`, colMid, detailY);
    detailY += 5;
  }

  y = Math.max(clientY, detailY) + 8;
  drawHLine(doc, y);
  y += 4;

  // —— Tableau articles ——
  const tableData = facture.articles.map((a) => [
    a.designation,
    String(a.quantite),
    formatCurrencyPdf(a.prix_unitaire, facture.devise),
    a.remise ? `${a.remise}%` : '-',
    formatCurrencyPdf(a.quantite * a.prix_unitaire * (1 - (a.remise || 0) / 100), facture.devise),
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN, right: MARGIN },
    head: [['Désignation', 'Qté', 'Prix unit.', 'Remise', 'Total']],
    body: tableData,
    theme: 'plain',
    headStyles: {
      fillColor: BLACK,
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: { top: 4, bottom: 4, left: 3, right: 3 },
    },
    bodyStyles: {
      fontSize: 9,
      textColor: BLACK,
      cellPadding: { top: 3.5, bottom: 3.5, left: 3, right: 3 },
    },
    alternateRowStyles: { fillColor: WHITE },
    styles: {
      lineColor: BLACK,
      lineWidth: 0.2,
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: 72 },
      1: { halign: 'center', cellWidth: 14 },
      2: { halign: 'right', cellWidth: 28 },
      3: { halign: 'center', cellWidth: 20 },
      4: { halign: 'right', cellWidth: 28 },
    },
  });

  y = doc.lastAutoTable.finalY + 12;
  const totalsX = 125;
  const amountX = rightCol;

  const addTotalLine = (label, amount, { bold = false, gap = 7 } = {}) => {
    drawText(doc, label, totalsX, y, { size: 10, bold });
    drawText(doc, amount, amountX, y, { size: 10, bold, align: 'right' });
    y += gap;
  };

  addTotalLine('Total HT', formatCurrencyPdf(facture.total_ht, facture.devise));

  if (facture.calcul_detail?.remise_globale_montant) {
    addTotalLine('Remise globale', `-${formatCurrencyPdf(facture.calcul_detail.remise_globale_montant, facture.devise)}`);
  }

  if (facture.calcul_detail?.tva_detail?.length) {
    facture.calcul_detail.tva_detail.forEach((t) => {
      addTotalLine(`TVA ${t.taux}%`, formatCurrencyPdf(t.montant, facture.devise));
    });
  } else {
    addTotalLine('TVA', formatCurrencyPdf(facture.tva, facture.devise));
  }

  y += 2;
  drawHLine(doc, y, totalsX - 5, amountX);
  y += 6;
  addTotalLine('TOTAL TTC', formatCurrencyPdf(facture.total_ttc, facture.devise), { bold: true, gap: 0 });

  y += 18;
  drawHLine(doc, y);
  y += 10;

  // —— Signature numérique & vérification ——
  const sigBoxW = 75;
  const sigBoxH = 32;
  const qrSize = 28;

  drawSectionLabel(doc, 'Signature numérique', MARGIN, y);

  const qrX = rightCol - qrSize;
  drawSectionLabel(doc, 'Vérification', qrX, y);
  y += 5;

  setDrawBlack(doc, 0.4);
  doc.rect(MARGIN, y, sigBoxW, sigBoxH);

  if (facture.signature) {
    doc.addImage(facture.signature, 'PNG', MARGIN + 2, y + 2, sigBoxW - 4, sigBoxH - 4);
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    setBlack(doc);
    doc.text('Document non signé', MARGIN + 4, y + sigBoxH / 2 + 2);
  }

  const verifyUrl = `${window.location.origin}/verify/${facture.numero}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 120, margin: 0, color: { dark: '#000000', light: '#FFFFFF' } });
  doc.addImage(qrDataUrl, 'PNG', qrX, y, qrSize, qrSize);

  const sigInfoY = y + sigBoxH + 6;
  if (facture.signature) {
    drawText(doc, `Signé le ${formatDate(facture.date_creation)}`, MARGIN, sigInfoY, { size: 8 });
  }
  drawText(doc, 'Scanner pour vérifier', qrX, sigInfoY, { size: 8 });

  // —— Pied de page ——
  const footerY = 285;
  drawHLine(doc, footerY - 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setBlack(doc);
  const footer = [
    companyInfo.nom_entreprise || companyInfo.nom,
    companyInfo.adresse,
    companyInfo.email,
  ].filter(Boolean).join(' · ');
  doc.text(footer, PAGE_W / 2, footerY, { align: 'center' });

  // Return base64 string instead of downloading
  console.log('✅ PDF généré, conversion en base64...');
  const pdfBase64 = doc.output('datauristring').split(',')[1];
  console.log(`📦 Taille du PDF: ${(pdfBase64.length / 1024 / 1024).toFixed(2)} MB`);
  return pdfBase64;
  } catch (error) {
    console.error('❌ Erreur génération PDF:', error);
    throw error;
  }
};
