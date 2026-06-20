import User from '../models/User.js';
import { signTokens, setTokenCookies, clearTokenCookies } from '../utils/tokens.js';
import { AppError } from '../middlewares/errorHandler.js';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { getProfilesDir } from '../middlewares/uploadProfile.js';

export const register = async (req, res, next) => {
  try {
    const { nom, email, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) throw new AppError('Cet email est déjà utilisé', 409);
    const user = await User.create({ nom, email, password, role: role || 'user' });
    const tokens = signTokens(user);
    setTokenCookies(res, tokens);
    res.status(201).json({ user, message: 'Compte créé avec succès' });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Email ou mot de passe incorrect', 401);
    }
    const tokens = signTokens(user);
    setTokenCookies(res, tokens);
    res.json({ user: user.toJSON(), message: 'Connexion réussie' });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res) => {
  clearTokenCookies(res);
  res.json({ message: 'Déconnexion réussie' });
};

export const me = async (req, res) => {
  res.json({ user: req.user.toJSON() });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { nom, email, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) throw new AppError('Utilisateur introuvable', 404);

    if (nom?.trim()) user.nom = nom.trim();

    if (email && email.toLowerCase() !== user.email) {
      const exists = await User.findOne({ email: email.toLowerCase() });
      if (exists) throw new AppError('Cet email est déjà utilisé', 409);
      user.email = email.toLowerCase();
    }

    if (newPassword) {
      if (!currentPassword) throw new AppError('Mot de passe actuel requis', 400);
      if (!(await user.comparePassword(currentPassword))) {
        throw new AppError('Mot de passe actuel incorrect', 401);
      }
      if (newPassword.length < 6) throw new AppError('Le nouveau mot de passe doit contenir au moins 6 caractères', 400);
      user.password = newPassword;
    }

    await user.save();
    res.json({ user: user.toJSON(), message: 'Profil mis à jour avec succès' });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) throw new AppError('Refresh token manquant', 401);
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) throw new AppError('Utilisateur introuvable', 401);
    const tokens = signTokens(user);
    setTokenCookies(res, tokens);
    res.json({ user: user.toJSON() });
  } catch (err) {
    next(err);
  }
};

const removeProfilePhoto = (photoPath) => {
  if (!photoPath?.startsWith('/uploads/')) return;
  const filePath = path.join(getProfilesDir(), path.basename(photoPath));
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

export const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('Aucun fichier fourni', 400);

    const user = await User.findById(req.user._id);
    if (!user) throw new AppError('Utilisateur introuvable', 404);

    removeProfilePhoto(user.photo_profil);

    const photo_profil = `/uploads/profiles/${req.file.filename}`;
    user.photo_profil = photo_profil;
    await user.save();

    res.json({ photo_profil, user: user.toJSON() });
  } catch (err) {
    if (req.file?.filename) {
      const uploaded = path.join(getProfilesDir(), req.file.filename);
      if (fs.existsSync(uploaded)) fs.unlinkSync(uploaded);
    }
    next(err);
  }
};

export const deleteProfilePhoto = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) throw new AppError('Utilisateur introuvable', 404);

    removeProfilePhoto(user.photo_profil);
    user.photo_profil = '';
    await user.save();

    res.json({ user: user.toJSON() });
  } catch (err) {
    next(err);
  }
};
