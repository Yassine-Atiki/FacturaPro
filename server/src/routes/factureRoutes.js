import { Router } from 'express';
import {
  getFactures, getFacture, createFacture, updateFacture, deleteFacture,
  updateSuivi, validateFacture, rejectFacture, getDashboardStats, previewCalcul, verifyFacture, emailFacture,
} from '../controllers/factureController.js';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.js';

const router = Router();

router.get('/verify/:numero', verifyFacture);

router.use(authMiddleware);

router.get('/dashboard/stats', getDashboardStats);
router.post('/preview', previewCalcul);
router.get('/', getFactures);
router.get('/:id', getFacture);
router.post('/', createFacture);
router.put('/:id', updateFacture);
router.patch('/:id/suivi', updateSuivi);
router.post('/:id/email', emailFacture);
router.delete('/:id', deleteFacture);
router.patch('/:id/validate', roleMiddleware('admin'), validateFacture);
router.patch('/:id/reject', roleMiddleware('admin'), rejectFacture);

export default router;
