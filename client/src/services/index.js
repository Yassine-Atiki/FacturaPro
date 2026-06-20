import apiClient from './apiClient';

export const authService = {
  login: (data) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  me: () => apiClient.get('/auth/me'),
  updateProfile: (data) => apiClient.put('/auth/profile', data),
  register: (data) => apiClient.post('/auth/register', data),
  uploadProfilePhoto: (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    return apiClient.post('/auth/profile/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteProfilePhoto: () => apiClient.delete('/auth/profile/photo'),
};

export const clientService = {
  getAll: (params) => apiClient.get('/clients', { params }),
  getById: (id) => apiClient.get(`/clients/${id}`),
  create: (data) => apiClient.post('/clients', data),
  update: (id, data) => apiClient.put(`/clients/${id}`, data),
  delete: (id) => apiClient.delete(`/clients/${id}`),
};

export const factureService = {
  getAll: (params) => apiClient.get('/factures', { params }),
  getById: (id) => apiClient.get(`/factures/${id}`),
  create: (data) => apiClient.post('/factures', data),
  update: (id, data) => apiClient.put(`/factures/${id}`, data),
  delete: (id) => apiClient.delete(`/factures/${id}`),
  updateSuivi: (id, data) => apiClient.patch(`/factures/${id}/suivi`, data),
  validate: (id) => apiClient.patch(`/factures/${id}/validate`),
  reject: (id, data) => apiClient.patch(`/factures/${id}/reject`, data),
  preview: (data) => apiClient.post('/factures/preview', data),
  getStats: () => apiClient.get('/factures/dashboard/stats'),
  verify: (numero) => apiClient.get(`/factures/verify/${numero}`),
  sendEmail: (id, pdfBase64) => apiClient.post(`/factures/${id}/email`, { pdfBase64 }),
};

export const catalogueService = {
  getCatalogue: () => apiClient.get('/catalogue/catalogue'),
  getArticles: () => apiClient.get('/catalogue/articles'),
  getCategories: () => apiClient.get('/catalogue/categories'),
  getParametres: () => apiClient.get('/catalogue/parametres'),
  createArticle: (data) => apiClient.post('/catalogue/articles', data),
  updateArticle: (id, data) => apiClient.put(`/catalogue/articles/${id}`, data),
  deleteArticle: (id) => apiClient.delete(`/catalogue/articles/${id}`),
  createCategory: (data) => apiClient.post('/catalogue/categories', data),
  updateCategory: (id, data) => apiClient.put(`/catalogue/categories/${id}`, data),
  deleteCategory: (id) => apiClient.delete(`/catalogue/categories/${id}`),
  updateParametres: (data) => apiClient.put('/catalogue/parametres', data),
  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append('logo', file);
    return apiClient.post('/catalogue/parametres/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteLogo: () => apiClient.delete('/catalogue/parametres/logo'),
  getExchangeRates: (base, symbols) => apiClient.get('/catalogue/exchange-rates', { params: { base, symbols: symbols?.join(',') } }),
  createSociete: (data) => apiClient.post('/catalogue/societes', data),
  updateSociete: (id, data) => apiClient.put(`/catalogue/societes/${id}`, data),
  deleteSociete: (id) => apiClient.delete(`/catalogue/societes/${id}`),
};
