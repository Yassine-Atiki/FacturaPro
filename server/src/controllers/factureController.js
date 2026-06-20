import Facture from '../models/Facture.js';
import Client from '../models/Client.js';
import { readData } from '../config/jsonStore.js';
import { calculateFacture, generateNumero } from '../services/facturationService.js';
import { sendFactureEmail } from '../services/emailService.js';
import { AppError } from '../middlewares/errorHandler.js';

const populateOpts = [
  { path: 'client_id', select: 'nom email tel adresse' },
  { path: 'user_id', select: 'nom email' },
];

const emitNotification = (req, event, data) => {
  const io = req.app.get('io');
  if (io) io.emit(event, data);
};

export const getFactures = async (req, res, next) => {
  try {
    const { statut, search, annee, archived } = req.query;
    const filter = {};
    if (req.user.role === 'user') filter.user_id = req.user._id;
    if (statut) filter.statut = statut;
    if (annee) {
      const y = parseInt(annee, 10);
      filter.date_creation = { $gte: new Date(`${y}-01-01`), $lte: new Date(`${y}-12-31T23:59:59`) };
    }
    if (archived === 'true') {
      const months = parseInt(process.env.ARCHIVE_MONTHS || '12', 10);
      const cutoff = new Date();
      cutoff.setMonth(cutoff.getMonth() - months);
      filter.date_creation = { ...filter.date_creation, $lte: cutoff };
    }
    let factures = await Facture.find(filter).populate(populateOpts).sort({ createdAt: -1 });
    if (search) {
      const s = search.toLowerCase();
      factures = factures.filter(
        (f) =>
          f.numero.toLowerCase().includes(s) ||
          f.client_id?.nom?.toLowerCase().includes(s)
      );
    }
    res.json(factures);
  } catch (err) {
    next(err);
  }
};

export const getFacture = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === 'user') filter.user_id = req.user._id;
    const facture = await Facture.findOne(filter).populate(populateOpts);
    if (!facture) throw new AppError('Facture introuvable', 404);
    res.json(facture);
  } catch (err) {
    next(err);
  }
};

export const verifyFacture = async (req, res, next) => {
  try {
    const facture = await Facture.findOne({ numero: req.params.numero })
      .populate('client_id', 'nom email')
      .select('-signature');
    if (!facture) throw new AppError('Facture introuvable', 404);
    res.json({
      numero: facture.numero,
      statut: facture.statut,
      total_ttc: facture.total_ttc,
      devise: facture.devise,
      date_creation: facture.date_creation,
      client: facture.client_id?.nom,
      validated: facture.validated_by_admin,
    });
  } catch (err) {
    next(err);
  }
};

export const createFacture = async (req, res, next) => {
  try {
    const data = await readData();
    const calcul = calculateFacture(
      req.body.articles,
      req.body.methode_facturation || 'simple',
      req.body.remise_globale || 0,
      data.categories
    );
    const numero = await generateNumero(Facture);
    const facture = await Facture.create({
      ...req.body,
      numero,
      user_id: req.user._id,
      total_ht: calcul.total_ht,
      tva: calcul.tva,
      total_ttc: calcul.total_ttc,
      calcul_detail: calcul,
      historique: [{ action: 'creation', par: req.user._id, commentaire: 'Facture créée' }],
    });
    const populated = await Facture.findById(facture._id).populate(populateOpts);
    emitNotification(req, 'facture:created', {
      message: `Nouvelle facture ${numero}`,
      factureId: facture._id,
      userId: req.user._id,
    });
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

export const updateFacture = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === 'user') filter.user_id = req.user._id;
    const existing = await Facture.findOne(filter);
    if (!existing) throw new AppError('Facture introuvable', 404);
    if (existing.validated_by_admin && req.user.role === 'user') {
      throw new AppError('Facture validée, modification impossible', 403);
    }
    let update = { ...req.body };
    if (req.body.articles) {
      const data = await readData();
      const calcul = calculateFacture(
        req.body.articles,
        req.body.methode_facturation || existing.methode_facturation,
        req.body.remise_globale ?? existing.remise_globale,
        data.categories
      );
      update = { ...update, total_ht: calcul.total_ht, tva: calcul.tva, total_ttc: calcul.total_ttc, calcul_detail: calcul };
    }
    const facture = await Facture.findByIdAndUpdate(req.params.id, update, { new: true }).populate(populateOpts);
    res.json(facture);
  } catch (err) {
    next(err);
  }
};

export const updateSuivi = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === 'user') filter.user_id = req.user._id;
    const { date_depot, date_encaissement, type_virement, statut } = req.body;
    const facture = await Facture.findOneAndUpdate(
      filter,
      { date_depot, date_encaissement, type_virement, statut },
      { new: true }
    ).populate(populateOpts);
    if (!facture) throw new AppError('Facture introuvable', 404);
    res.json(facture);
  } catch (err) {
    next(err);
  }
};

export const validateFacture = async (req, res, next) => {
  try {
    const facture = await Facture.findById(req.params.id).populate('client_id');
    if (!facture) throw new AppError('Facture introuvable', 404);
    facture.validated_by_admin = true;
    facture.statut = 'payee';
    facture.historique.push({ action: 'validation', par: req.user._id, commentaire: 'Validée par admin' });
    await facture.save();
    if (facture.client_id?.email) {
      await sendFactureEmail({
        to: facture.client_id.email,
        clientNom: facture.client_id.nom,
        numero: facture.numero,
        totalTtc: facture.total_ttc,
        devise: facture.devise,
      });
    }
    const populated = await Facture.findById(facture._id).populate(populateOpts);
    emitNotification(req, 'facture:validated', {
      message: `Facture ${facture.numero} validée`,
      factureId: facture._id,
      userId: facture.user_id,
    });
    res.json(populated);
  } catch (err) {
    next(err);
  }
};

export const rejectFacture = async (req, res, next) => {
  try {
    const facture = await Facture.findById(req.params.id);
    if (!facture) throw new AppError('Facture introuvable', 404);
    facture.statut = 'rejetee';
    facture.motif_rejet = req.body.motif || '';
    facture.historique.push({ action: 'rejet', par: req.user._id, commentaire: req.body.motif });
    await facture.save();
    const populated = await Facture.findById(facture._id).populate(populateOpts);
    emitNotification(req, 'facture:rejected', {
      message: `Facture ${facture.numero} rejetée`,
      factureId: facture._id,
      userId: facture.user_id,
    });
    res.json(populated);
  } catch (err) {
    next(err);
  }
};

export const deleteFacture = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === 'user') filter.user_id = req.user._id;
    const facture = await Facture.findOneAndDelete(filter);
    if (!facture) throw new AppError('Facture introuvable', 404);
    res.json({ message: 'Facture supprimée' });
  } catch (err) {
    next(err);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const filter = req.user.role === 'user' ? { user_id: req.user._id } : {};
    const factures = await Facture.find(filter).populate('client_id', 'nom');
    const data = await readData();

    const total = factures.length;
    const enAttente = factures.filter((f) => f.statut === 'en_attente').length;
    const payees = factures.filter((f) => f.statut === 'payee').length;
    const rejetees = factures.filter((f) => f.statut === 'rejetee').length;
    const totalEncaisse = factures.filter((f) => f.statut === 'payee').reduce((s, f) => s + f.total_ttc, 0);
    const montantMoyen = total ? totalEncaisse / payees || 0 : 0;

    const monthlyMap = {};
    factures.forEach((f) => {
      const key = `${f.date_creation.getFullYear()}-${String(f.date_creation.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyMap[key]) monthlyMap[key] = { mois: key, count: 0, ca: 0 };
      monthlyMap[key].count += 1;
      if (f.statut === 'payee') monthlyMap[key].ca += f.total_ttc;
    });
    const evolution = Object.values(monthlyMap).sort((a, b) => a.mois.localeCompare(b.mois));

    const clientMap = {};
    factures.forEach((f) => {
      const nom = f.client_id?.nom || 'Inconnu';
      if (!clientMap[nom]) clientMap[nom] = 0;
      clientMap[nom] += f.total_ttc;
    });
    const topClients = Object.entries(clientMap)
      .map(([nom, montant]) => ({ nom, montant }))
      .sort((a, b) => b.montant - a.montant)
      .slice(0, 5);

    const catMap = {};
    factures.forEach((f) => {
      f.articles.forEach((a) => {
        const cat = data.categories.find((c) => c.id === a.categorie_id);
        const nom = cat?.nom || 'Autre';
        if (!catMap[nom]) catMap[nom] = 0;
        catMap[nom] += a.quantite * a.prix_unitaire;
      });
    });
    const caParCategorie = Object.entries(catMap).map(([nom, montant]) => ({ nom, montant }));

    res.json({
      kpis: { total, enAttente, payees, rejetees, totalEncaisse, montantMoyen },
      evolution,
      statuts: [
        { name: 'Payées', value: payees, color: '#10B981' },
        { name: 'En attente', value: enAttente, color: '#F59E0B' },
        { name: 'Rejetées', value: rejetees, color: '#EF4444' },
      ],
      topClients,
      caParCategorie,
    });
  } catch (err) {
    next(err);
  }
};

export const previewCalcul = async (req, res, next) => {
  try {
    const data = await readData();
    const calcul = calculateFacture(
      req.body.articles,
      req.body.methode_facturation || 'simple',
      req.body.remise_globale || 0,
      data.categories
    );
    res.json(calcul);
  } catch (err) {
    next(err);
  }
};

export const emailFacture = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === 'user') filter.user_id = req.user._id;
    
    const facture = await Facture.findOne(filter).populate(populateOpts);
    if (!facture) throw new AppError('Facture introuvable', 404);
    
    const client = await Client.findById(facture.client_id);
    if (!client?.email) throw new AppError('Le client n\'a pas d\'adresse email', 400);
    
    // Get PDF buffer from request body (sent from frontend)
    const { pdfBase64 } = req.body;
    if (!pdfBase64) throw new AppError('PDF manquant', 400);
    
    const pdfBuffer = Buffer.from(pdfBase64, 'base64');
    
    const data = await readData();
    
    // Send email with PDF
    await sendFactureEmail({
      facture: facture.toObject(),
      client: client.toObject(),
      parametres: data.parametres,
      pdfBuffer,
      pdfFilename: `Facture-${facture.numero}.pdf`,
    });
    
    // Update history
    facture.historique.push({
      action: 'envoi_email',
      par: req.user._id,
      commentaire: `Email envoyé à ${client.email}`,
    });
    await facture.save();
    
    res.json({ message: `Facture envoyée par email à ${client.email}`, success: true });
  } catch (err) {
    next(err);
  }
};
