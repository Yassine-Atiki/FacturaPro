import { useState } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Tabs, Tab, MenuItem,
} from '@mui/material';
import { Plus, Pencil, Trash2, Tag, Banknote, FolderTree, Percent } from 'lucide-react';
import { useCatalogue } from '../../hooks/useCatalogue';
import { useConfirm } from '../../hooks/useConfirm';
import { catalogueService } from '../../services';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import ModalActions from '../../components/common/ModalActions';
import { FormSection, FormTextField, FormSelect } from '../../components/common/FormField';
import { LoadingState } from '../../components/common/States';
import { colors } from '../../theme/glassStyles';

const ArticlesPage = () => {
  const { articles, categories, loading, fetchCatalogue } = useCatalogue();
  const { confirm, dialog } = useConfirm();
  const [tab, setTab] = useState(0);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  const openCreate = () => {
    setForm(tab === 0 ? { designation: '', prix_unitaire: 0, categorie_id: categories[0]?.id } : { nom: '', tva: 20 });
    setModal('create');
  };

  const openEdit = (item) => { setForm({ ...item }); setModal('edit'); };

  const handleSave = async () => {
    if (tab === 0) {
      if (modal === 'create') await catalogueService.createArticle(form);
      else await catalogueService.updateArticle(form.id, form);
    } else {
      if (modal === 'create') await catalogueService.createCategory(form);
      else await catalogueService.updateCategory(form.id, form);
    }
    setModal(null);
    fetchCatalogue();
  };

  const handleDelete = async (item) => {
    const isArticle = tab === 0;
    const label = isArticle ? item.designation : item.nom;
    const ok = await confirm({
      title: isArticle ? 'Supprimer cet article ?' : 'Supprimer cette catégorie ?',
      message: `« ${label} » sera définitivement retiré du catalogue. Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
    });
    if (!ok) return;
    if (isArticle) await catalogueService.deleteArticle(item.id);
    else await catalogueService.deleteCategory(item.id);
    fetchCatalogue();
  };

  if (loading) return <LoadingState />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Articles" />
          <Tab label="Catégories" />
        </Tabs>
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={openCreate}>Ajouter</Button>
      </Box>

      <Card sx={{ p: 0 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {tab === 0 ? (
                  <><TableCell>Désignation</TableCell><TableCell>Prix unitaire</TableCell><TableCell>Catégorie</TableCell><TableCell align="right">Actions</TableCell></>
                ) : (
                  <><TableCell>Nom</TableCell><TableCell>TVA (%)</TableCell><TableCell align="right">Actions</TableCell></>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {(tab === 0 ? articles : categories).map((item) => (
                <TableRow key={item.id}>
                  {tab === 0 ? (
                    <>
                      <TableCell sx={{ fontWeight: 600, color: colors.text }}>{item.designation}</TableCell>
                      <TableCell>{item.prix_unitaire} DH</TableCell>
                      <TableCell>{categories.find((c) => c.id === item.categorie_id)?.nom}</TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell sx={{ fontWeight: 600, color: colors.text }}>{item.nom}</TableCell>
                      <TableCell>{item.tva}%</TableCell>
                    </>
                  )}
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => openEdit(item)}><Pencil size={16} /></IconButton>
                    <IconButton size="small" onClick={() => handleDelete(item)} sx={{ color: '#EF4444' }}><Trash2 size={16} /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === 'create' ? (tab === 0 ? 'Nouvel article' : 'Nouvelle catégorie') : (tab === 0 ? 'Modifier l\'article' : 'Modifier la catégorie')}
        subtitle={tab === 0 ? 'Définissez la désignation, le prix et la catégorie fiscale.' : 'Configurez le nom et le taux de TVA applicable.'}
        actions={<ModalActions onCancel={() => setModal(null)} onConfirm={handleSave} confirmLabel={modal === 'create' ? 'Créer' : 'Enregistrer'} />}
      >
        {tab === 0 ? (
          <FormSection title="Informations article">
            <FormTextField
              icon={Tag}
              label="Désignation"
              placeholder="Ex. Ordinateur portable"
              value={form.designation || ''}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
            />
            <FormTextField
              icon={Banknote}
              label="Prix unitaire"
              type="number"
              endAdornment="DH"
              value={form.prix_unitaire || ''}
              onChange={(e) => setForm({ ...form, prix_unitaire: Number(e.target.value) })}
              slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
            />
            <FormSelect
              icon={FolderTree}
              label="Catégorie"
              value={form.categorie_id ?? ''}
              onChange={(e) => setForm({ ...form, categorie_id: Number(e.target.value) })}
            >
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.nom} — TVA {c.tva}%
                </MenuItem>
              ))}
            </FormSelect>
          </FormSection>
        ) : (
          <FormSection title="Informations catégorie">
            <FormTextField
              icon={FolderTree}
              label="Nom de la catégorie"
              placeholder="Ex. Électronique"
              value={form.nom || ''}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
            />
            <FormTextField
              icon={Percent}
              label="Taux de TVA"
              type="number"
              endAdornment="%"
              value={form.tva ?? 20}
              onChange={(e) => setForm({ ...form, tva: Number(e.target.value) })}
              slotProps={{ htmlInput: { min: 0, max: 100, step: 0.5 } }}
            />
          </FormSection>
        )}
      </Modal>
      {dialog}
    </Box>
  );
};

export default ArticlesPage;
