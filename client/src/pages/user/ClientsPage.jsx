import { useState } from 'react';
import {
  Box, Button, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, InputAdornment,
} from '@mui/material';
import { Plus, Search, Pencil, Trash2, Users, User, Mail, Phone, MapPin } from 'lucide-react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useClients } from '../../hooks/useClients';
import { useConfirm } from '../../hooks/useConfirm';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import ModalActions from '../../components/common/ModalActions';
import { FormSection, FormTextField, FormInfoBanner } from '../../components/common/FormField';
import { LoadingState, EmptyState } from '../../components/common/States';
import { colors } from '../../theme/glassStyles';
import { formatDate } from '../../utils/facturation';

const schema = Yup.object({
  nom: Yup.string().required('Nom requis'),
  email: Yup.string().email('Email invalide').required('Email requis'),
  tel: Yup.string(),
  adresse: Yup.string(),
});

const ClientsPage = () => {
  const { clients, loading, fetchClients, createClient, updateClient, deleteClient } = useClients();
  const { confirm, dialog } = useConfirm();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchClients(e.target.value);
  };

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (client) => { setEditing(client); setModalOpen(true); };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    if (editing) await updateClient(editing._id, values);
    else await createClient(values);
    setSubmitting(false);
    resetForm();
    setModalOpen(false);
  };

  const handleDelete = async (client) => {
    const ok = await confirm({
      title: 'Supprimer ce client ?',
      message: `« ${client.nom} » et toutes ses données associées seront définitivement supprimés.`,
      confirmLabel: 'Supprimer',
    });
    if (!ok) return;
    await deleteClient(client._id);
  };

  if (loading) return <LoadingState />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <TextField
          size="small" placeholder="Rechercher un client..." value={search} onChange={handleSearch}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={18} color={colors.textLight} /></InputAdornment> } }}
          sx={{ minWidth: 280 }}
        />
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={openCreate}>Nouveau client</Button>
      </Box>

      <Card sx={{ p: 0 }}>
        {clients.length === 0 ? (
          <EmptyState icon={Users} title="Aucun client" description="Commencez par ajouter votre premier client." action={<Button variant="contained" onClick={openCreate} startIcon={<Plus size={18} />}>Ajouter un client</Button>} />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nom</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Téléphone</TableCell>
                  <TableCell>Adresse</TableCell>
                  <TableCell>Créé le</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clients.map((c) => (
                  <TableRow key={c._id}>
                    <TableCell sx={{ fontWeight: 600, color: colors.text }}>{c.nom}</TableCell>
                    <TableCell>{c.email}</TableCell>
                    <TableCell>{c.tel || '—'}</TableCell>
                    <TableCell>{c.adresse || '—'}</TableCell>
                    <TableCell>{formatDate(c.createdAt)}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => openEdit(c)}><Pencil size={16} /></IconButton>
                      <IconButton size="small" onClick={() => handleDelete(c)} sx={{ color: '#EF4444' }}><Trash2 size={16} /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Modifier le client' : 'Nouveau client'}
        subtitle={editing ? 'Mettez à jour les informations de contact du client.' : 'Ajoutez un client à votre carnet pour lui émettre des factures.'}
        actions={
          <ModalActions
            onCancel={() => setModalOpen(false)}
            confirmLabel={editing ? 'Enregistrer' : 'Créer'}
            confirmType="submit"
            formId="client-form"
          />
        }
      >
        <Formik initialValues={{ nom: editing?.nom || '', email: editing?.email || '', tel: editing?.tel || '', adresse: editing?.adresse || '' }} validationSchema={schema} onSubmit={handleSubmit} enableReinitialize>
          {({ values, errors, touched, handleChange, handleBlur }) => (
            <Form id="client-form">
              {editing && (
                <FormInfoBanner title={editing.nom} subtitle={`Client depuis le ${formatDate(editing.createdAt)}`} />
              )}
              <FormSection title="Identité">
                <FormTextField
                  icon={User}
                  label="Nom complet"
                  name="nom"
                  placeholder="Ex. Société Atlas SARL"
                  value={values.nom}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.nom && !!errors.nom}
                  helperText={touched.nom && errors.nom}
                />
              </FormSection>
              <FormSection title="Coordonnées">
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  <FormTextField
                    icon={Mail}
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="contact@entreprise.ma"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.email && !!errors.email}
                    helperText={touched.email && errors.email}
                  />
                  <FormTextField
                    icon={Phone}
                    label="Téléphone"
                    name="tel"
                    placeholder="+212 6 00 00 00 00"
                    value={values.tel}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                </Box>
                <FormTextField
                  icon={MapPin}
                  label="Adresse"
                  name="adresse"
                  placeholder="Rue, ville, code postal..."
                  value={values.adresse}
                  onChange={handleChange}
                  multiline
                  rows={3}
                />
              </FormSection>
            </Form>
          )}
        </Formik>
      </Modal>
      {dialog}
    </Box>
  );
};

export default ClientsPage;
