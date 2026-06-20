const DEFAULT_TVA = 20;
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const lineSubtotal = (line) => (line.quantite || 0) * (line.prix_unitaire || 0);

export const calculateFacture = (articles, methode, remiseGlobale = 0, categories = []) => {
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.tva]));

  switch (methode) {
    case 'remise_ligne': {
      const lignes = articles.map((line) => {
        const sousTotal = lineSubtotal(line);
        const remiseMontant = sousTotal * ((line.remise || 0) / 100);
        const totalLigne = sousTotal - remiseMontant;
        return { ...line, sousTotal, remiseMontant, totalLigne };
      });
      const totalHt = round(lignes.reduce((s, l) => s + l.totalLigne, 0));
      const tva = round(totalHt * (DEFAULT_TVA / 100));
      return { lignes, total_ht: totalHt, tva, total_ttc: round(totalHt + tva), tva_detail: [{ taux: DEFAULT_TVA, montant: tva }] };
    }
    case 'remise_globale': {
      const lignes = articles.map((line) => {
        const sousTotal = lineSubtotal(line);
        return { ...line, sousTotal, totalLigne: sousTotal };
      });
      const totalHtBrut = lignes.reduce((s, l) => s + l.totalLigne, 0);
      const remiseMontant = totalHtBrut * (remiseGlobale / 100);
      const totalHt = round(totalHtBrut - remiseMontant);
      const tva = round(totalHt * (DEFAULT_TVA / 100));
      return { lignes, total_ht: totalHt, remise_globale_montant: round(remiseMontant), tva, total_ttc: round(totalHt + tva), tva_detail: [{ taux: DEFAULT_TVA, montant: tva }] };
    }
    case 'par_categorie': {
      const lignes = articles.map((line) => {
        const sousTotal = lineSubtotal(line);
        const taux = line.tva_taux ?? catMap[line.categorie_id] ?? DEFAULT_TVA;
        const tvaMontant = round(sousTotal * (taux / 100));
        return { ...line, sousTotal, totalLigne: sousTotal, tva_taux: taux, tvaMontant };
      });
      const totalHt = round(lignes.reduce((s, l) => s + l.totalLigne, 0));
      const tva = round(lignes.reduce((s, l) => s + l.tvaMontant, 0));
      const tvaMap = {};
      lignes.forEach((l) => { tvaMap[l.tva_taux] = (tvaMap[l.tva_taux] || 0) + l.tvaMontant; });
      const tva_detail = Object.entries(tvaMap).map(([taux, montant]) => ({ taux: Number(taux), montant: round(montant) }));
      return { lignes, total_ht: totalHt, tva, total_ttc: round(totalHt + tva), tva_detail };
    }
    default: {
      const lignes = articles.map((line) => {
        const sousTotal = lineSubtotal(line);
        return { ...line, sousTotal, totalLigne: sousTotal };
      });
      const totalHt = round(lignes.reduce((s, l) => s + l.totalLigne, 0));
      const tva = round(totalHt * (DEFAULT_TVA / 100));
      return { lignes, total_ht: totalHt, tva, total_ttc: round(totalHt + tva), tva_detail: [{ taux: DEFAULT_TVA, montant: tva }] };
    }
  }
};

export const formatCurrency = (amount, devise = 'MAD') => {
  const symbols = { MAD: 'DH', EUR: '€', USD: '$' };
  return `${Number(amount).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} ${symbols[devise] || devise}`;
};

/** Format monétaire compatible jsPDF (sans espaces insécables Unicode) */
export const formatCurrencyPdf = (amount, devise = 'MAD') => {
  const symbols = { MAD: 'DH', EUR: 'EUR', USD: 'USD' };
  const num = Number(amount);
  if (Number.isNaN(num)) return `0,00 ${symbols[devise] || devise}`;

  const fixed = Math.abs(num).toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const sign = num < 0 ? '-' : '';
  return `${sign}${grouped},${decPart} ${symbols[devise] || devise}`;
};

export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const STATUT_CONFIG = {
  en_attente: { label: 'En attente', color: 'warning', bg: 'rgba(251, 191, 36, 0.18)', text: '#B45309' },
  payee: { label: 'Payée', color: 'success', bg: 'rgba(52, 211, 153, 0.18)', text: '#047857' },
  rejetee: { label: 'Rejetée', color: 'error', bg: 'rgba(244, 63, 94, 0.12)', text: '#BE123C' },
};

export const METHODE_LABELS = {
  simple: 'Simple HT + TVA',
  remise_ligne: 'Remise par ligne',
  remise_globale: 'Remise globale',
  par_categorie: 'TVA par catégorie',
};
