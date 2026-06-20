import { useState, useEffect, useCallback } from 'react';
import { factureService } from '../services';

export const useFactures = (params = {}) => {
  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFactures = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await factureService.getAll(params);
      setFactures(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur chargement factures');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetchFactures(); }, [fetchFactures]);

  return { factures, loading, error, fetchFactures, setFactures };
};

export const useDashboardStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    factureService.getStats()
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading };
};
