import { readData, writeData, getNextId } from '../config/jsonStore.js';
import { AppError } from '../middlewares/errorHandler.js';
import { fetchLiveRates, buildDevisesFromRates } from '../services/exchangeRateService.js';
import { POPULAR_CURRENCIES } from '../utils/currencies.js';
import fs from 'fs';
import path from 'path';
import { getLogosDir } from '../middlewares/uploadLogo.js';

export const getArticles = async (_req, res, next) => {
  try {
    const data = await readData();
    res.json(data.articles);
  } catch (err) {
    next(err);
  }
};

export const createArticle = async (req, res, next) => {
  try {
    const data = await readData();
    const article = { id: getNextId(data.articles), ...req.body };
    data.articles.push(article);
    await writeData(data);
    res.status(201).json(article);
  } catch (err) {
    next(err);
  }
};

export const updateArticle = async (req, res, next) => {
  try {
    const data = await readData();
    const idx = data.articles.findIndex((a) => a.id === parseInt(req.params.id, 10));
    if (idx === -1) throw new AppError('Article introuvable', 404);
    data.articles[idx] = { ...data.articles[idx], ...req.body, id: data.articles[idx].id };
    await writeData(data);
    res.json(data.articles[idx]);
  } catch (err) {
    next(err);
  }
};

export const deleteArticle = async (req, res, next) => {
  try {
    const data = await readData();
    const idx = data.articles.findIndex((a) => a.id === parseInt(req.params.id, 10));
    if (idx === -1) throw new AppError('Article introuvable', 404);
    data.articles.splice(idx, 1);
    await writeData(data);
    res.json({ message: 'Article supprimé' });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (_req, res, next) => {
  try {
    const data = await readData();
    res.json(data.categories);
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const data = await readData();
    const category = { id: getNextId(data.categories), ...req.body };
    data.categories.push(category);
    await writeData(data);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const data = await readData();
    const idx = data.categories.findIndex((c) => c.id === parseInt(req.params.id, 10));
    if (idx === -1) throw new AppError('Catégorie introuvable', 404);
    data.categories[idx] = { ...data.categories[idx], ...req.body, id: data.categories[idx].id };
    await writeData(data);
    res.json(data.categories[idx]);
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const data = await readData();
    const idx = data.categories.findIndex((c) => c.id === parseInt(req.params.id, 10));
    if (idx === -1) throw new AppError('Catégorie introuvable', 404);
    data.categories.splice(idx, 1);
    await writeData(data);
    res.json({ message: 'Catégorie supprimée' });
  } catch (err) {
    next(err);
  }
};

export const getParametres = async (_req, res, next) => {
  try {
    const data = await readData();
    res.json(data.parametres);
  } catch (err) {
    next(err);
  }
};

export const updateParametres = async (req, res, next) => {
  try {
    const data = await readData();
    data.parametres = { ...data.parametres, ...req.body };
    await writeData(data);
    res.json(data.parametres);
  } catch (err) {
    next(err);
  }
};

export const createSociete = async (req, res, next) => {
  try {
    const data = await readData();
    const societe = { 
      id: `soc${getNextId(data.parametres.societes || [])}`, 
      ...req.body,
      active: true,
    };
    if (!data.parametres.societes) data.parametres.societes = [];
    data.parametres.societes.push(societe);
    await writeData(data);
    res.status(201).json(societe);
  } catch (err) {
    next(err);
  }
};

export const updateSociete = async (req, res, next) => {
  try {
    const data = await readData();
    const idx = data.parametres.societes?.findIndex((s) => s.id === req.params.id);
    if (idx === -1 || idx === undefined) throw new AppError('Société introuvable', 404);
    data.parametres.societes[idx] = { 
      ...data.parametres.societes[idx], 
      ...req.body, 
      id: data.parametres.societes[idx].id 
    };
    await writeData(data);
    res.json(data.parametres.societes[idx]);
  } catch (err) {
    next(err);
  }
};

export const deleteSociete = async (req, res, next) => {
  try {
    const data = await readData();
    const idx = data.parametres.societes?.findIndex((s) => s.id === req.params.id);
    if (idx === -1 || idx === undefined) throw new AppError('Société introuvable', 404);
    
    // Don't allow deleting if only one société exists
    if (data.parametres.societes.length === 1) {
      throw new AppError('Impossible de supprimer la dernière société', 400);
    }
    
    data.parametres.societes.splice(idx, 1);
    await writeData(data);
    res.json({ message: 'Société supprimée' });
  } catch (err) {
    next(err);
  }
};

const removeLogoFile = (logoPath) => {
  if (!logoPath?.startsWith('/uploads/')) return;
  const filePath = path.join(getLogosDir(), path.basename(logoPath));
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

export const uploadParametresLogo = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('Aucun fichier fourni', 400);

    const data = await readData();
    removeLogoFile(data.parametres.logo_path);

    const logo_path = `/uploads/logos/${req.file.filename}`;
    data.parametres = { ...data.parametres, logo_path, logo_url: '' };
    await writeData(data);

    res.json({ logo_path, parametres: data.parametres });
  } catch (err) {
    if (req.file?.filename) {
      const uploaded = path.join(getLogosDir(), req.file.filename);
      if (fs.existsSync(uploaded)) fs.unlinkSync(uploaded);
    }
    next(err);
  }
};

export const deleteParametresLogo = async (req, res, next) => {
  try {
    const data = await readData();
    removeLogoFile(data.parametres.logo_path);
    data.parametres = { ...data.parametres, logo_path: '', logo_url: '' };
    await writeData(data);
    res.json(data.parametres);
  } catch (err) {
    next(err);
  }
};

export const getExchangeRates = async (req, res, next) => {
  try {
    const base = (req.query.base || 'MAD').toUpperCase();
    const symbols = req.query.symbols
      ? req.query.symbols.split(',').map((s) => s.trim().toUpperCase())
      : POPULAR_CURRENCIES;

    const live = await fetchLiveRates(base);
    const devises = buildDevisesFromRates(base, live.rates, symbols);

    res.json({
      ...live,
      devises,
    });
  } catch (err) {
    next(err);
  }
};

export const getCatalogue = async (_req, res, next) => {
  try {
    const data = await readData();
    const articles = data.articles.map((a) => ({
      ...a,
      categorie: data.categories.find((c) => c.id === a.categorie_id),
    }));
    res.json({ articles, categories: data.categories, parametres: data.parametres });
  } catch (err) {
    next(err);
  }
};
