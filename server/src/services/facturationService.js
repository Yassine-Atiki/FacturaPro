const DEFAULT_TVA = 20;

const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const lineSubtotal = (line) => line.quantite * line.prix_unitaire;

export const calculateFacture = (articles, methode, remiseGlobale = 0, categories = []) => {
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.tva]));

  switch (methode) {
    case 'remise_ligne': {
      const lignes = articles.map((line) => {
        const sousTotal = lineSubtotal(line);
        const remiseMontant = sousTotal * ((line.remise || 0) / 100);
        const totalLigne = sousTotal - remiseMontant;
        return { ...line, sousTotal, remiseMontant, totalLigne, tvaMontant: 0 };
      });
      const totalHt = round(lignes.reduce((s, l) => s + l.totalLigne, 0));
      const tva = round(totalHt * (DEFAULT_TVA / 100));
      return {
        lignes,
        total_ht: totalHt,
        tva,
        total_ttc: round(totalHt + tva),
        tva_detail: [{ taux: DEFAULT_TVA, montant: tva }],
      };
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
      return {
        lignes,
        total_ht: totalHt,
        remise_globale_montant: round(remiseMontant),
        tva,
        total_ttc: round(totalHt + tva),
        tva_detail: [{ taux: DEFAULT_TVA, montant: tva }],
      };
    }

    case 'par_categorie': {
      const lignes = articles.map((line) => {
        const sousTotal = lineSubtotal(line);
        const taux = line.tva_taux ?? catMap[line.categorie_id] ?? DEFAULT_TVA;
        const tvaMontant = sousTotal * (taux / 100);
        return { ...line, sousTotal, totalLigne: sousTotal, tva_taux: taux, tvaMontant: round(tvaMontant) };
      });
      const totalHt = round(lignes.reduce((s, l) => s + l.totalLigne, 0));
      const tva = round(lignes.reduce((s, l) => s + l.tvaMontant, 0));
      const tvaMap = {};
      lignes.forEach((l) => {
        if (!tvaMap[l.tva_taux]) tvaMap[l.tva_taux] = 0;
        tvaMap[l.tva_taux] += l.tvaMontant;
      });
      const tva_detail = Object.entries(tvaMap).map(([taux, montant]) => ({
        taux: Number(taux),
        montant: round(montant),
      }));
      return { lignes, total_ht: totalHt, tva, total_ttc: round(totalHt + tva), tva_detail };
    }

  default: {
      const lignes = articles.map((line) => {
        const sousTotal = lineSubtotal(line);
        return { ...line, sousTotal, totalLigne: sousTotal };
      });
      const totalHt = round(lignes.reduce((s, l) => s + l.totalLigne, 0));
      const tva = round(totalHt * (DEFAULT_TVA / 100));
      return {
        lignes,
        total_ht: totalHt,
        tva,
        total_ttc: round(totalHt + tva),
        tva_detail: [{ taux: DEFAULT_TVA, montant: tva }],
      };
    }
  }
};

export const generateNumero = async (FactureModel) => {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;
  const last = await FactureModel.findOne({ numero: new RegExp(`^${prefix}`) })
    .sort({ numero: -1 })
    .lean();
  const seq = last ? parseInt(last.numero.split('-')[2], 10) + 1 : 1;
  return `${prefix}${String(seq).padStart(4, '0')}`;
};
