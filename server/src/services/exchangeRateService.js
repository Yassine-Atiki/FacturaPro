import { AppError } from '../middlewares/errorHandler.js';
import { getSymbol, POPULAR_CURRENCIES } from '../utils/currencies.js';

const API_URL = 'https://open.er-api.com/v6/latest';

export const fetchLiveRates = async (base = 'MAD') => {
  const code = base.toUpperCase();
  const res = await fetch(`${API_URL}/${code}`);
  if (!res.ok) throw new AppError('Service de taux indisponible', 502);

  const data = await res.json();
  if (data.result !== 'success') throw new AppError('Impossible de récupérer les taux de change', 502);

  return {
    base: data.base_code,
    updatedAt: data.time_last_update_utc,
    rates: data.rates,
    provider: 'ExchangeRate-API',
  };
};

export const buildDevisesFromRates = (base, rates, codes = POPULAR_CURRENCIES) => {
  const baseCode = base.toUpperCase();
  const unique = [...new Set([baseCode, ...codes.map((c) => c.toUpperCase())])];

  return unique.map((code) => ({
    code,
    symbole: getSymbol(code),
    taux: code === baseCode ? 1 : Number(rates[code]) || 0,
  })).filter((d) => d.taux > 0 || d.code === baseCode);
};
