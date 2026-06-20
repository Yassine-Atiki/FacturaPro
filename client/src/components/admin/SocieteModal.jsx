import { useState, useEffect } from 'react';
import { Button, TextField, Box } from '@mui/material';
import { Building2, Mail, Phone, MapPin, X, Save } from 'lucide-react';
import Modal from '../common/Modal';
import { FormSection, FormTextField } from '../common/FormField';
import { colors } from '../../theme/glassStyles';

const SocieteModal = ({ open, onClose, onSave, societe = null }) => {
  const [form, setForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
    active: true,
  });

  useEffect(() => {
    if (societe) {
      setForm(societe);
    } else {
      setForm({
        nom: '',
        email: '',
        telephone: '',
        adresse: '',
        active: true,
      });
    }
  }, [societe, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={societe ? 'Modifier la société' : 'Ajouter une société'}
      subtitle="Gérez les informations de l'entité juridique"
    >
      <form onSubmit={handleSubmit}>
        <FormSection title="Informations générales">
          <FormTextField
            icon={Building2}
            label="Raison sociale"
            placeholder="FacturaPro SARL"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
            required
          />
          <FormTextField
            icon={Mail}
            label="Email"
            type="email"
            placeholder="contact@entreprise.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <FormTextField
            icon={Phone}
            label="Téléphone"
            placeholder="+212 5 22 00 00 00"
            value={form.telephone}
            onChange={(e) => setForm({ ...form, telephone: e.target.value })}
          />
          <FormTextField
            icon={MapPin}
            label="Adresse complète"
            multiline
            rows={2}
            placeholder="123 Avenue Mohammed V, Casablanca"
            value={form.adresse}
            onChange={(e) => setForm({ ...form, adresse: e.target.value })}
          />
        </FormSection>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}>
          <Button
            variant="text"
            startIcon={<X size={16} />}
            onClick={onClose}
            sx={{ borderRadius: '12px' }}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<Save size={16} />}
            sx={{ borderRadius: '12px' }}
          >
            {societe ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </Box>
      </form>
    </Modal>
  );
};

export default SocieteModal;
