export const CURRENCY_SYMBOLS = {
  MAD: 'DH',
  EUR: '€',
  USD: '$',
  GBP: '£',
  CHF: 'CHF',
  CAD: 'CA$',
  AED: 'AED',
  SAR: 'SAR',
  TND: 'TND',
  JPY: '¥',
  CNY: '¥',
  TRY: '₺',
  DZD: 'DZD',
};

export const POPULAR_CURRENCIES = ['MAD', 'EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AED', 'SAR', 'TND'];

/** Liste affichée dans le sélecteur (comme la maquette) */
export const BILLING_CURRENCY_OPTIONS = ['MAD', 'EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AED'];

export const DEFAULT_BILLING_CURRENCIES = ['MAD', 'EUR', 'USD'];

export const getCurrencySymbol = (code) => CURRENCY_SYMBOLS[code] || code;

/** Garantit MAD + EUR + USD au minimum dans la liste */
export const normalizeDevises = (parametres) => {
  const base = parametres?.devise_par_defaut || 'MAD';
  const existing = parametres?.devises || [];
  const byCode = Object.fromEntries(existing.map((d) => [d.code, d]));
  const codes = [...new Set([base, ...DEFAULT_BILLING_CURRENCIES, ...existing.map((d) => d.code)])];

  return codes.map((code) => ({
    code,
    symbole: byCode[code]?.symbole || getCurrencySymbol(code),
    taux: byCode[code]?.taux ?? (code === base ? 1 : 0),
  }));
};

/** Met à jour les taux sans supprimer les devises actives */
export const mergeDevisesWithRates = (current, fromApi, base) => {
  const apiMap = Object.fromEntries((fromApi || []).map((d) => [d.code, d]));
  const codes = [...new Set([...(current || []).map((d) => d.code), ...(fromApi || []).map((d) => d.code)])];

  return codes.map((code) => {
    const cur = current?.find((d) => d.code === code);
    const api = apiMap[code];
    return {
      code,
      symbole: api?.symbole || cur?.symbole || getCurrencySymbol(code),
      taux: code === base ? 1 : Number(api?.taux ?? cur?.taux ?? 0),
    };
  });
};
