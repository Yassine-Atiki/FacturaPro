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

export const getSymbol = (code) => CURRENCY_SYMBOLS[code] || code;
