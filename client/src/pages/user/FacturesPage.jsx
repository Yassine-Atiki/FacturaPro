import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, MenuItem, Select, FormControl, InputLabel, InputAdornment,
} from '@mui/material';
import { Plus, Search, Download, FileText, Eye, Check, X, Calendar, CalendarCheck, ArrowLeftRight, CircleDot, MessageSquare } from 'lucide-react';
import { useFactures } from '../../hooks/useFactures';
import { useAuth } from '../../context/AuthContext';
import { factureService } from '../../services';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ModalActions from '../../components/common/ModalActions';
import EmailFactureButton from '../../components/factures/EmailFactureButton';
import { FormSection, FormTextField, FormSelect, FormInfoBanner, dateFieldProps } from '../../components/common/FormField';
import { LoadingState, EmptyState } from '../../components/common/States';
import { formatCurrency, formatDate } from '../../utils/facturation';
import { colors } from '../../theme/glassStyles';
import { generateFacturePDF, exportFacturesExcel } from '../../utils/pdf';
import { useCatalogue } from '../../hooks/useCatalogue';

const STATUT_OPTIONS = [
  { value: 'en_attente', label: 'En attente', color: colors.orange },
  { value: 'payee', label: 'Payée', color: '#34D399' },
  { value: 'rejetee', label: 'Rejetée', color: colors.rose },
];

const FacturesPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [statut, setStatut] = useState('');
  const [search, setSearch] = useState('');
  const { factures, loading, fetchFactures } = useFactures({ statut: statut || undefined, search: search || undefined });
  const { parametres } = useCatalogue();
  const [suiviModal, setSuiviModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [motif, setMotif] = useState('');

  const handleValidate = async (id) => {
    await factureService.validate(id);
    fetchFactures();
  };

  const handleReject = async () => {
    await factureService.reject(rejectModal._id, { motif });
    setRejectModal(null);
    setMotif('');
    fetchFactures();
  };

  const handleSuivi = async () => {
    await factureService.updateSuivi(suiviModal._id, suiviModal);
    setSuiviModal(null);
    fetchFactures();
  };

  if (loading) return <LoadingState />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField size="small" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={18} color={colors.textLight} /></InputAdornment> } }} />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Statut</InputLabel>
            <Select value={statut} label="Statut" onChange={(e) => setStatut(e.target.value)}>
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="en_attente">En attente</MenuItem>
              <MenuItem value="payee">Payée</MenuItem>
              <MenuItem value="rejetee">Rejetée</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<Download size={18} />} onClick={() => exportFacturesExcel(factures)}>Export Excel</Button>
          {!isAdmin && <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => navigate('/factures/nouvelle')}>Nouvelle facture</Button>}
        </Box>
      </Box>

      <Card sx={{ p: 0 }}>
        {factures.length === 0 ? (
          <EmptyState icon={FileText} title="Aucune facture" description="Créez votre première facture pour commencer." action={!isAdmin && <Button variant="contained" onClick={() => navigate('/factures/nouvelle')}>Créer une facture</Button>} />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>N° Facture</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Total TTC</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {factures.map((f) => (
                  <TableRow key={f._id}>
                    <TableCell sx={{ fontWeight: 600, color: colors.teal }}>{f.numero}</TableCell>
                    <TableCell>{f.client_id?.nom}</TableCell>
                    <TableCell>{formatDate(f.date_creation)}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{formatCurrency(f.total_ttc, f.devise)}</TableCell>
                    <TableCell><StatusBadge statut={f.statut} /></TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => generateFacturePDF(f, parametres)} title="PDF"><Download size={16} /></IconButton>
                      <EmailFactureButton facture={f} onSuccess={fetchFactures} />
                      <IconButton size="small" onClick={() => setSuiviModal({ ...f, statut: f.statut, type_virement: f.type_virement || '' })} title="Suivi"><Eye size={16} /></IconButton>
                      {isAdmin && f.statut === 'en_attente' && (
                        <>
                          <IconButton size="small" onClick={() => handleValidate(f._id)} sx={{ color: '#10B981' }}><Check size={16} /></IconButton>
                          <IconButton size="small" onClick={() => setRejectModal(f)} sx={{ color: '#EF4444' }}><X size={16} /></IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      <Modal
        open={!!suiviModal}
        onClose={() => setSuiviModal(null)}
        title="Suivi de facture"
        subtitle="Mettez à jour les dates de paiement et le statut d'encaissement."
        actions={<ModalActions onCancel={() => setSuiviModal(null)} onConfirm={handleSuivi} />}
      >
        {suiviModal && (
          <>
            <FormInfoBanner
              title={suiviModal.numero}
              subtitle={`${suiviModal.client_id?.nom || 'Client'} · ${formatCurrency(suiviModal.total_ttc, suiviModal.devise)}`}
            />
            <FormSection title="Dates de paiement">
              <FormTextField
                {...dateFieldProps}
                icon={Calendar}
                label="Date de dépôt"
                value={suiviModal.date_depot?.slice(0, 10) || ''}
                onChange={(e) => setSuiviModal({ ...suiviModal, date_depot: e.target.value })}
              />
              <FormTextField
                {...dateFieldProps}
                icon={CalendarCheck}
                label="Date d'encaissement"
                value={suiviModal.date_encaissement?.slice(0, 10) || ''}
                onChange={(e) => setSuiviModal({ ...suiviModal, date_encaissement: e.target.value })}
              />
            </FormSection>
            <FormSection title="Détails du règlement">
              <FormTextField
                icon={ArrowLeftRight}
                label="Type de virement"
                placeholder="Ex. Virement bancaire, chèque..."
                value={suiviModal.type_virement || ''}
                onChange={(e) => setSuiviModal({ ...suiviModal, type_virement: e.target.value })}
              />
              <FormSelect
                icon={CircleDot}
                label="Statut"
                value={suiviModal.statut}
                onChange={(e) => setSuiviModal({ ...suiviModal, statut: e.target.value })}
              >
                {STATUT_OPTIONS.map((s) => (
                  <MenuItem key={s.value} value={s.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: s.color }} />
                      {s.label}
                    </Box>
                  </MenuItem>
                ))}
              </FormSelect>
            </FormSection>
          </>
        )}
      </Modal>

      <Modal
        open={!!rejectModal}
        onClose={() => setRejectModal(null)}
        title="Rejeter la facture"
        subtitle="Indiquez le motif du rejet. Le client en sera informé."
        actions={<ModalActions onCancel={() => setRejectModal(null)} onConfirm={handleReject} confirmLabel="Rejeter" confirmColor="error" />}
      >
        <FormSection>
          <FormTextField
            icon={MessageSquare}
            label="Motif du rejet"
            multiline
            rows={3}
            placeholder="Décrivez la raison du rejet..."
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
          />
        </FormSection>
      </Modal>
    </Box>
  );
};

export default FacturesPage;
