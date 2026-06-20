import Client from '../models/Client.js';
import { AppError } from '../middlewares/errorHandler.js';

export const getClients = async (req, res, next) => {
  try {
    const { search } = req.query;
    const filter = search
      ? { $or: [{ nom: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] }
      : {};
    const clients = await Client.find(filter).sort({ createdAt: -1 });
    res.json(clients);
  } catch (err) {
    next(err);
  }
};

export const getClient = async (req, res, next) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) throw new AppError('Client introuvable', 404);
    res.json(client);
  } catch (err) {
    next(err);
  }
};

export const createClient = async (req, res, next) => {
  try {
    const client = await Client.create(req.body);
    res.status(201).json(client);
  } catch (err) {
    next(err);
  }
};

export const updateClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!client) throw new AppError('Client introuvable', 404);
    res.json(client);
  } catch (err) {
    next(err);
  }
};

export const deleteClient = async (req, res, next) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) throw new AppError('Client introuvable', 404);
    res.json({ message: 'Client supprimé' });
  } catch (err) {
    next(err);
  }
};
