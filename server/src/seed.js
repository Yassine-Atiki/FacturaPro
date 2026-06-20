import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Client from './models/Client.js';
import Facture from './models/Facture.js';
import connectDB from './config/db.js';

const seed = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Client.deleteMany(), Facture.deleteMany()]);

  const admin = await User.create({
    nom: 'Admin FacturaPro',
    email: 'admin@facturapro.ma',
    password: 'admin123',
    role: 'admin',
  });

  const user = await User.create({
    nom: 'Comptable Demo',
    email: 'user@facturapro.ma',
    password: 'user123',
    role: 'user',
  });

  const clients = await Client.insertMany([
    { nom: 'Tech Solutions Maroc', email: 'contact@techsolutions.ma', tel: '+212 6 12 34 56 78', adresse: 'Casablanca, Maroc' },
    { nom: 'Digital Agency', email: 'info@digitalagency.com', tel: '+212 5 24 00 00 00', adresse: 'Rabat, Maroc' },
    { nom: 'Startup Innov', email: 'hello@startupinnov.ma', tel: '+212 6 98 76 54 32', adresse: 'Marrakech, Maroc' },
  ]);

  await Facture.create({
    numero: 'FAC-2026-0001',
    client_id: clients[0]._id,
    user_id: user._id,
    articles: [
      { article_id: 1, designation: 'Ordinateur portable', quantite: 2, prix_unitaire: 8500, remise: 0, categorie_id: 1, tva_taux: 20 },
      { article_id: 3, designation: 'Consultation IT', quantite: 5, prix_unitaire: 800, remise: 0, categorie_id: 2, tva_taux: 10 },
    ],
    methode_facturation: 'simple',
    total_ht: 21000,
    tva: 4200,
    total_ttc: 25200,
    statut: 'en_attente',
    devise: 'MAD',
    societe_id: 'soc1',
    historique: [{ action: 'creation', par: user._id, commentaire: 'Facture de démonstration' }],
  });

  console.log('Seed terminé !');
  console.log('Admin: admin@facturapro.ma / admin123');
  console.log('User:  user@facturapro.ma / user123');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
