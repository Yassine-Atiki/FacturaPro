import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrencyPdf, formatDate, METHODE_LABELS } from './facturation';

const BLACK = [0, 0, 0];
const GRAY = [100, 100, 100];
const LIGHT_GRAY = [220, 220, 220];
const WHITE = [255, 255, 255];
const MARGIN = 20;
const PAGE_W = 210;

// Lightweight PDF for email - no images, B&W only
export const generateLightweightPDFBuffer = async (facture, parametres = {}) => {
  try {
    console.log('📄 Génération PDF léger pour email...');
    const doc = new jsPDF();
    const client = facture.client_id;
    
    // Get société info if societe_id is provided
    const societe = facture.societe_id && parametres.societes
      ? parametres.societes.find(s => s.id === facture.societe_id)
      : null;
    
    // Use société info if available, otherwise use parametres
    const companyInfo = societe || parametres;
    
    let y = 20;

    // === HEADER - Company name only (no logo) ===
    doc.setFillColor(...BLACK);
    doc.rect(0, 0, PAGE_W, 35, 'F');
    
    doc.setTextColor(...WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(companyInfo.nom_entreprise || companyInfo.nom || 'FacturaPro', MARGIN, 15);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`${companyInfo.adresse || ''}`, MARGIN, 22);
    doc.text(`${companyInfo.telephone || ''} • ${companyInfo.email || ''}`, MARGIN, 28);

    // Invoice number and details (right side)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.text('FACTURE', PAGE_W - MARGIN, 15, { align: 'right' });
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`N° ${facture.numero}`, PAGE_W - MARGIN, 22, { align: 'right' });
    doc.text(`Date: ${formatDate(facture.date_creation)}`, PAGE_W - MARGIN, 28, { align: 'right' });

    y = 45;

    // === CLIENT INFO ===
    doc.setTextColor(...BLACK);
    doc.setFillColor(...LIGHT_GRAY);
    doc.rect(MARGIN, y, 85, 30, 'F');
    
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('FACTURÉ À', MARGIN + 3, y);
    
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(client?.nom || '', MARGIN + 3, y);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    y += 5;
    if (client?.email) {
      doc.text(client.email, MARGIN + 3, y);
      y += 4;
    }
    if (client?.adresse) {
      const lines = doc.splitTextToSize(client.adresse, 75);
      lines.forEach(line => {
        doc.text(line, MARGIN + 3, y);
        y += 4;
      });
    }

    // === DETAILS ===
    const detailX = MARGIN + 90;
    y = 53;
    doc.setFillColor(...LIGHT_GRAY);
    doc.rect(detailX, 45, 85, 30, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('DÉTAILS', detailX + 3, y);
    
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const methodeLabel = METHODE_LABELS[facture.methode_facturation] || facture.methode_facturation;
    doc.text(`Méthode: ${methodeLabel}`, detailX + 3, y);
    
    y += 5;
    const statutLabels = { en_attente: 'En attente', payee: 'Payée', rejetee: 'Rejetée' };
    const statutLabel = statutLabels[facture.statut] || facture.statut;
    doc.text(`Statut: ${statutLabel}`, detailX + 3, y);
    
    y += 5;
    doc.text(`Devise: ${facture.devise}`, detailX + 3, y);

    y = 85;

    // === TABLE ===
    const tableData = facture.articles.map((a) => [
      a.designation,
      String(a.quantite),
      formatCurrencyPdf(a.prix_unitaire, facture.devise),
      a.remise ? `${a.remise}%` : '-',
      formatCurrencyPdf(a.quantite * a.prix_unitaire * (1 - (a.remise || 0) / 100), facture.devise),
    ]);

    autoTable(doc, {
      startY: y,
      head: [['Désignation', 'Qté', 'P.U.', 'Remise', 'Total']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: BLACK,
        textColor: WHITE,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: {
        fontSize: 9,
        textColor: BLACK,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { halign: 'center', cellWidth: 20 },
        2: { halign: 'right', cellWidth: 25 },
        3: { halign: 'center', cellWidth: 20 },
        4: { halign: 'right', cellWidth: 25 },
      },
    });

    // === TOTALS ===
    y = doc.lastAutoTable.finalY + 15;
    const totalsX = 130;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    
    doc.text('Total HT:', totalsX, y);
    doc.text(formatCurrencyPdf(facture.total_ht, facture.devise), PAGE_W - MARGIN, y, { align: 'right' });
    y += 7;

    if (facture.calcul_detail?.remise_globale_montant) {
      doc.text('Remise globale:', totalsX, y);
      doc.text(`-${formatCurrencyPdf(facture.calcul_detail.remise_globale_montant, facture.devise)}`, PAGE_W - MARGIN, y, { align: 'right' });
      y += 7;
    }

    if (facture.calcul_detail?.tva_detail?.length) {
      facture.calcul_detail.tva_detail.forEach((t) => {
        doc.text(`TVA ${t.taux}%:`, totalsX, y);
        doc.text(formatCurrencyPdf(t.montant, facture.devise), PAGE_W - MARGIN, y, { align: 'right' });
        y += 7;
      });
    } else {
      doc.text('TVA:', totalsX, y);
      doc.text(formatCurrencyPdf(facture.tva, facture.devise), PAGE_W - MARGIN, y, { align: 'right' });
      y += 7;
    }

    // Total line
    doc.setLineWidth(0.5);
    doc.line(totalsX, y - 2, PAGE_W - MARGIN, y - 2);
    y += 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('TOTAL TTC:', totalsX, y);
    doc.text(formatCurrencyPdf(facture.total_ttc, facture.devise), PAGE_W - MARGIN, y, { align: 'right' });

    // === FOOTER ===
    y = 270;
    doc.setLineWidth(0.3);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...GRAY);
    
    const footer = [
      companyInfo.nom_entreprise || companyInfo.nom,
      companyInfo.adresse,
      companyInfo.email,
    ].filter(Boolean).join(' • ');
    
    doc.text(footer, PAGE_W / 2, y, { align: 'center' });
    
    y += 5;
    doc.text(`Facture ${facture.numero} - Émise le ${formatDate(facture.date_creation)}`, PAGE_W / 2, y, { align: 'center' });

    // Convert to base64
    console.log('✅ PDF léger généré, conversion en base64...');
    const pdfBase64 = doc.output('datauristring').split(',')[1];
    console.log(`📦 Taille du PDF léger: ${(pdfBase64.length / 1024).toFixed(2)} KB`);
    
    return pdfBase64;
  } catch (error) {
    console.error('❌ Erreur génération PDF léger:', error);
    throw error;
  }
};
