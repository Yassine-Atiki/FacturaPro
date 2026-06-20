import { useState, useEffect, useCallback } from 'react';
import { clientService } from '../services';

export const useClients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClients = useCallback(async (search = '') => {
    setLoading(true);
    try {
      const { data } = await clientService.getAll({ search });
      setClients(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur chargement clients');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  const createClient = async (payload) => {
    const { data } = await clientService.create(payload);
    setClients((prev) => [data, ...prev]);
    return data;
  };

  const updateClient = async (id, payload) => {
    const { data } = await clientService.update(id, payload);
    setClients((prev) => prev.map((c) => (c._id === id ? data : c)));
    return data;
  };

  const deleteClient = async (id) => {
    await clientService.delete(id);
    setClients((prev) => prev.filter((c) => c._id !== id));
  };

  return { clients, loading, error, fetchClients, createClient, updateClient, deleteClient };
};
