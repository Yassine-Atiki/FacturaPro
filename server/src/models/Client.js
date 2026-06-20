import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    tel: { type: String, trim: true, default: '' },
    adresse: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

const Client = mongoose.model('Client', clientSchema);
export default Client;
