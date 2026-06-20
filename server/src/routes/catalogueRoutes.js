import { Router } from 'express';
import {
  getArticles, createArticle, updateArticle, deleteArticle,
  getCategories, createCategory, updateCategory, deleteCategory,
  getParametres, updateParametres, uploadParametresLogo, deleteParametresLogo,
  getCatalogue, getExchangeRates,
  createSociete, updateSociete, deleteSociete,
} from '../controllers/catalogueController.js';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.js';
import { uploadLogoMiddleware } from '../middlewares/uploadLogo.js';

const router = Router();

router.get('/catalogue', authMiddleware, getCatalogue);
router.get('/articles', authMiddleware, getArticles);
router.get('/categories', authMiddleware, getCategories);
router.get('/parametres', authMiddleware, getParametres);
router.get('/exchange-rates', authMiddleware, getExchangeRates);

router.use(authMiddleware, roleMiddleware('admin'));

router.post('/articles', createArticle);
router.put('/articles/:id', updateArticle);
router.delete('/articles/:id', deleteArticle);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);
router.put('/parametres', updateParametres);
router.post('/parametres/logo', uploadLogoMiddleware.single('logo'), uploadParametresLogo);
router.delete('/parametres/logo', deleteParametresLogo);
router.post('/societes', createSociete);
router.put('/societes/:id', updateSociete);
router.delete('/societes/:id', deleteSociete);

export default router;
