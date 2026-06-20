import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { register, login, logout, me, refresh, updateProfile, uploadProfilePhoto, deleteProfilePhoto } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/auth.js';
import { uploadProfileMiddleware } from '../middlewares/uploadProfile.js';

const router = Router();

const registerValidation = [
  body('nom').trim().notEmpty().withMessage('Nom requis'),
  body('email').isEmail().withMessage('Email invalide'),
  body('password').isLength({ min: 6 }).withMessage('Mot de passe min 6 caractères'),
];

const loginValidation = [
  body('email').isEmail().withMessage('Email invalide'),
  body('password').notEmpty().withMessage('Mot de passe requis'),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/logout', logout);
router.post('/refresh', refresh);
const profileValidation = [
  body('nom').optional().trim().notEmpty().withMessage('Nom requis'),
  body('email').optional().isEmail().withMessage('Email invalide'),
  body('newPassword').optional().isLength({ min: 6 }).withMessage('Mot de passe min 6 caractères'),
];

router.get('/me', authMiddleware, me);
router.put('/profile', authMiddleware, profileValidation, validate, updateProfile);
router.post('/profile/photo', authMiddleware, uploadProfileMiddleware.single('photo'), uploadProfilePhoto);
router.delete('/profile/photo', authMiddleware, deleteProfilePhoto);

export default router;
