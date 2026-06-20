import { useState, useEffect } from 'react';
import { catalogueService } from '../services';

export const useCatalogue = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [parametres, setParametres] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCatalogue = async () => {
    setLoading(true);
    try {
      const { data } = await catalogueService.getCatalogue();
      setArticles(data.articles);
      setCategories(data.categories);
      setParametres(data.parametres);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCatalogue(); }, []);

  return { articles, categories, parametres, loading, fetchCatalogue, setArticles, setCategories, setParametres };
};
