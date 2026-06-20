import mongoose from 'mongoose';

const articleLineSchema = new mongoose.Schema(
  {
    article_id: { type: Number },
    designation: { type: String, required: true },
    quantite: { type: Number, required: true, min: 1 },
    prix_unitaire: { type: Number, required: true, min: 0 },
    remise: { type: Number, default: 0, min: 0, max: 100 },
    categorie_id: { type: Number },
    tva_taux: { type: Number, default: 20 },
  },
  { _id: false }
);

const factureSchema = new mongoose.Schema(
  {
    numero: { type: String, required: true, unique: true },
    date_creation: { type: Date, default: Date.now },
    client_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    articles: [articleLineSchema],
    methode_facturation: {
      type: String,
      enum: ['simple', 'remise_ligne', 'remise_globale', 'par_categorie'],
      default: 'simple',
    },
    remise_globale: { type: Number, default: 0, min: 0, max: 100 },
    total_ht: { type: Number, default: 0 },
    tva: { type: Number, default: 0 },
    total_ttc: { type: Number, default: 0 },
    calcul_detail: { type: mongoose.Schema.Types.Mixed, default: {} },
    statut: { type: String, enum: ['en_attente', 'payee', 'rejetee'], default: 'en_attente' },
    date_depot: { type: Date },
    date_encaissement: { type: Date },
    type_virement: { type: String, default: '' },
    validated_by_admin: { type: Boolean, default: false },
    motif_rejet: { type: String, default: '' },
    signature: { type: String, default: '' },
    qr_code: { type: String, default: '' },
    devise: { type: String, default: 'MAD' },
    societe_id: { type: String, default: 'soc1' },
    historique: [
      {
        action: String,
        par: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        date: { type: Date, default: Date.now },
        commentaire: String,
      },
    ],
  },
  { timestamps: true }
);

const Facture = mongoose.model('Facture', factureSchema);
export default Facture;
