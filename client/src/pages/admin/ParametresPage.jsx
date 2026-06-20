import { useState, useEffect, useRef } from 'react';
import Grid from '@mui/material/Grid';
import {
  Box, Button, TextField, Typography, Snackbar, Alert, Divider, Chip,
  FormControl, InputLabel, Select, MenuItem, CircularProgress, IconButton, Tooltip,
} from '@mui/material';
import {
  Save, Building2, Coins, Archive, Layers, Mail, Phone, MapPin, CheckCircle2, RefreshCw, Upload, Trash2, User, Plus, Edit2,
} from 'lucide-react';
import { getCurrencySymbol, normalizeDevises, mergeDevisesWithRates, DEFAULT_BILLING_CURRENCIES } from '../../utils/currencies';
import { getCompanyLogoUrl, getProfilePhotoUrl } from '../../utils/assets';
import { useCatalogue } from '../../hooks/useCatalogue';
import { useAuth } from '../../context/AuthContext';
import { catalogueService, authService } from '../../services';
import Card from '../../components/common/Card';
import CompanyLogo from '../../components/common/CompanyLogo';
import CurrencyMultiSelect from '../../components/admin/CurrencyMultiSelect';
import SocieteModal from '../../components/admin/SocieteModal';
import { useConfirm } from '../../hooks/useConfirm';
import { LoadingState } from '../../components/common/States';
import { colors } from '../../theme/glassStyles';

const SectionHeader = ({ icon: Icon, title, description, color = colors.teal, bg = colors.tealLight }) => (
  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
    <Box
      sx={{
        width: 44,
        height: 44,
        borderRadius: '14px',
        bgcolor: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon size={20} color={color} strokeWidth={2} />
    </Box>
    <Box>
      <Typography sx={{ fontWeight: 700, fontSize: 16, color: colors.text, letterSpacing: '-0.02em' }}>
        {title}
      </Typography>
      <Typography sx={{ fontSize: 13, color: colors.textMuted, mt: 0.25 }}>{description}</Typography>
    </Box>
  </Box>
);

const FieldRow = ({ children }) => (
  <Grid container spacing={2}>{children}</Grid>
);

const PreviewRow = ({ icon: Icon, label, value }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1.25 }}>
    <Box sx={{ mt: 0.25, color: colors.textLight }}><Icon size={15} /></Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography sx={{ fontSize: 11, color: colors.textLight, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: 13, color: colors.text, fontWeight: 500, mt: 0.25, wordBreak: 'break-word' }}>
        {value || '—'}
      </Typography>
    </Box>
  </Box>
);

const ParametresPage = () => {
  const { parametres, loading, fetchCatalogue } = useCatalogue();
  const { user, refreshUser } = useAuth();
  const { confirm, dialog } = useConfirm();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoError, setLogoError] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [societeModal, setSocieteModal] = useState({ open: false, societe: null });
  const ratesBootstrapped = useRef(false);
  const logoInputRef = useRef(null);
  const photoInputRef = useRef(null);

  const profilePhoto = getProfilePhotoUrl(user);

  useEffect(() => {
    if (parametres) {
      setForm((prev) => {
        if (prev) return prev;
        return { ...parametres, devises: normalizeDevises(parametres) };
      });
    }
  }, [parametres]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, devises: normalizeDevises(form) };
      const { data } = await catalogueService.updateParametres(payload);
      setForm({ ...data, devises: normalizeDevises(data) });
      await fetchCatalogue();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const activeCodes = (form?.devises || []).map((d) => d.code);
  const baseDevise = form?.devise_par_defaut || 'MAD';

  const refreshRates = async (base = baseDevise, codes = activeCodes) => {
    if (!form) return;
    setRatesLoading(true);
    setRatesError('');
    try {
      const symbols = [...new Set([base, ...DEFAULT_BILLING_CURRENCIES, ...codes])];
      const { data } = await catalogueService.getExchangeRates(base, symbols);
      setForm((prev) => ({
        ...prev,
        devises: mergeDevisesWithRates(prev.devises, data.devises, base),
        taux_maj_le: data.updatedAt,
        taux_provider: data.provider,
      }));
    } catch (err) {
      setRatesError(err.response?.data?.message || 'Impossible de récupérer les taux en direct');
    } finally {
      setRatesLoading(false);
    }
  };

  useEffect(() => {
    if (!form || ratesBootstrapped.current) return;
    const base = form.devise_par_defaut || 'MAD';
    const missingRates = (form.devises || []).some(
      (d) => d.code !== base && Number(d.taux) <= 0,
    );
    if (missingRates) {
      ratesBootstrapped.current = true;
      refreshRates(base, (form.devises || []).map((d) => d.code));
    }
  }, [form]);

  const handleCurrenciesChange = (newCodes) => {
    const base = form.devise_par_defaut || 'MAD';
    const codes = [...new Set([base, ...newCodes])];
    const devises = codes.map((code) => {
      const existing = form.devises?.find((d) => d.code === code);
      return existing || { code, symbole: getCurrencySymbol(code), taux: code === base ? 1 : 0 };
    });
    setForm({ ...form, devises });
  };

  const handleDefaultDeviseChange = (code) => {
    const devises = form.devises || [];
    const exists = devises.some((d) => d.code === code);
    setForm({
      ...form,
      devise_par_defaut: code,
      devises: exists ? devises : [...devises, { code, symbole: getCurrencySymbol(code), taux: 1 }],
    });
  };

  const updateSociete = (i, field, value) => {
    const societes = [...form.societes];
    societes[i] = { ...societes[i], [field]: value };
    setForm({ ...form, societes });
  };

  const handleAddSociete = () => {
    setSocieteModal({ open: true, societe: null });
  };

  const handleEditSociete = (societe) => {
    setSocieteModal({ open: true, societe });
  };

  const handleSaveSociete = async (societeData) => {
    try {
      if (societeModal.societe) {
        // Update existing
        await catalogueService.updateSociete(societeModal.societe.id, societeData);
      } else {
        // Create new
        await catalogueService.createSociete(societeData);
      }
      await fetchCatalogue();
      setSocieteModal({ open: false, societe: null });
      setSaved(true);
    } catch (err) {
      console.error('Erreur sauvegarde société:', err);
    }
  };

  const handleDeleteSociete = async (societe) => {
    const ok = await confirm({
      title: 'Supprimer cette société ?',
      message: `Êtes-vous sûr de vouloir supprimer "${societe.nom}" ? Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
    });
    if (!ok) return;

    try {
      await catalogueService.deleteSociete(societe.id);
      await fetchCatalogue();
      setSaved(true);
    } catch (err) {
      console.error('Erreur suppression société:', err);
      alert(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const logoPreview = getCompanyLogoUrl(form);

  const handleLogoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('Veuillez sélectionner une image (PNG, JPG, WebP, GIF ou SVG).');
      e.target.value = '';
      return;
    }
    setLogoUploading(true);
    setLogoError('');
    try {
      const { data } = await catalogueService.uploadLogo(file);
      setForm((prev) => ({ ...prev, logo_path: data.logo_path, logo_url: '' }));
      await fetchCatalogue();
    } catch (err) {
      setLogoError(err.response?.data?.message || 'Échec du téléversement du logo');
    } finally {
      setLogoUploading(false);
      e.target.value = '';
    }
  };

  const handleLogoRemove = async () => {
    setLogoUploading(true);
    setLogoError('');
    try {
      await catalogueService.deleteLogo();
      setForm((prev) => ({ ...prev, logo_path: '', logo_url: '' }));
      await fetchCatalogue();
    } catch (err) {
      setLogoError(err.response?.data?.message || 'Impossible de supprimer le logo');
    } finally {
      setLogoUploading(false);
    }
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Veuillez sélectionner une image (PNG, JPG, WebP, GIF ou SVG).');
      e.target.value = '';
      return;
    }
    setPhotoUploading(true);
    setPhotoError('');
    try {
      await authService.uploadProfilePhoto(file);
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Échec du téléversement de la photo');
    } finally {
      setPhotoUploading(false);
      e.target.value = '';
    }
  };

  const handlePhotoRemove = async () => {
    setPhotoUploading(true);
    setPhotoError('');
    try {
      await authService.deleteProfilePhoto();
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Impossible de supprimer la photo');
    } finally {
      setPhotoUploading(false);
    }
  };

  if (loading || !form) return <LoadingState />;

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ mb: 3 }}>
            <SectionHeader
              icon={Building2}
              title="Identité de l'entreprise"
              description="Coordonnées affichées sur vos factures et documents officiels"
            />
            <FieldRow>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="Nom de l'entreprise" placeholder="FacturaPro SARL" value={form.nom_entreprise || ''} onChange={(e) => setForm({ ...form, nom_entreprise: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="Email de contact" placeholder="contact@entreprise.ma" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField fullWidth label="Téléphone" placeholder="+212 5 22 00 00 00" value={form.telephone || ''} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textMuted, mb: 1 }}>
                    Logo de l&apos;entreprise
                  </Typography>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    hidden
                    onChange={handleLogoSelect}
                  />
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={logoUploading ? <CircularProgress size={14} color="inherit" /> : <Upload size={16} />}
                      onClick={() => logoInputRef.current?.click()}
                      disabled={logoUploading}
                      sx={{ borderRadius: '10px' }}
                    >
                      {logoUploading ? 'Envoi...' : 'Choisir un fichier'}
                    </Button>
                    {form.logo_path && (
                      <Button
                        variant="text"
                        size="small"
                        color="error"
                        startIcon={<Trash2 size={16} />}
                        onClick={handleLogoRemove}
                        disabled={logoUploading}
                      >
                        Supprimer
                      </Button>
                    )}
                  </Box>
                  <Typography sx={{ fontSize: 11, color: colors.textLight, mt: 1 }}>
                    PNG, JPG, WebP, GIF ou SVG — max 2 Mo. Visible sur le profil et les factures PDF.
                  </Typography>
                  {logoError && (
                    <Alert severity="error" sx={{ mt: 1.5, borderRadius: '10px', py: 0 }}>{logoError}</Alert>
                  )}
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box
                  sx={{
                    height: '100%',
                    minHeight: 56,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    px: 2,
                    py: 1.5,
                    borderRadius: '12px',
                    bgcolor: 'rgba(255,255,255,0.35)',
                    border: '1px solid rgba(148, 163, 184, 0.2)',
                  }}
                >
                  <CompanyLogo
                    path={form.logo_path}
                    url={form.logo_url}
                    name={form.nom_entreprise}
                    size={48}
                    radius="12px"
                  />
                  <Box>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textMuted }}>
                      Aperçu du logo
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: colors.textLight, mt: 0.25 }}>
                      {logoPreview ? 'Logo chargé' : 'Aucun logo défini'}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth label="Adresse" multiline rows={2} placeholder="123 Avenue Mohammed V, Casablanca" value={form.adresse || ''} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
              </Grid>
            </FieldRow>
          </Card>

          <Card sx={{ mb: 3 }}>
            <SectionHeader
              icon={User}
              title="Profil Administrateur"
              description="Votre photo de profil personnelle (séparée du logo de l'entreprise)"
              color={colors.violet}
              bg={colors.violetLight}
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'auto 1fr' }, gap: 3, alignItems: 'center' }}>
              <Box sx={{ display: 'flex', justifyContent: { xs: 'center', sm: 'flex-start' } }}>
                {profilePhoto ? (
                  <Box sx={{ position: 'relative' }}>
                    <Box
                      component="img"
                      src={profilePhoto}
                      alt="Photo de profil"
                      sx={{
                        width: 88,
                        height: 88,
                        objectFit: 'cover',
                        borderRadius: '50%',
                        border: '3px solid rgba(255,255,255,0.9)',
                        boxShadow: '0 8px 24px rgba(20, 184, 166, 0.35)',
                      }}
                    />
                    {photoUploading && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: 'rgba(0,0,0,0.5)',
                          borderRadius: '50%',
                        }}
                      >
                        <CircularProgress size={24} sx={{ color: '#fff' }} />
                      </Box>
                    )}
                  </Box>
                ) : (
                  <CompanyLogo name={user?.nom} size={88} />
                )}
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 600, fontSize: 14, color: colors.text, mb: 0.5 }}>
                  {user?.nom}
                </Typography>
                <Typography sx={{ fontSize: 12, color: colors.textMuted, mb: 2 }}>
                  {user?.email}
                </Typography>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                  hidden
                  onChange={handlePhotoSelect}
                />
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={photoUploading ? <CircularProgress size={14} color="inherit" /> : <Upload size={16} />}
                    onClick={() => photoInputRef.current?.click()}
                    disabled={photoUploading}
                    sx={{ borderRadius: '10px' }}
                  >
                    {photoUploading ? 'Envoi...' : profilePhoto ? 'Changer la photo' : 'Ajouter une photo'}
                  </Button>
                  {profilePhoto && (
                    <Button
                      variant="text"
                      size="small"
                      color="error"
                      startIcon={<Trash2 size={16} />}
                      onClick={handlePhotoRemove}
                      disabled={photoUploading}
                    >
                      Supprimer
                    </Button>
                  )}
                </Box>
                <Typography sx={{ fontSize: 11, color: colors.textLight, mt: 1 }}>
                  PNG, JPG, WebP, GIF ou SVG — max 2 Mo. Visible dans la barre de navigation.
                </Typography>
                {photoError && (
                  <Alert severity="error" sx={{ mt: 1.5, borderRadius: '10px', py: 0 }}>{photoError}</Alert>
                )}
              </Box>
            </Box>
          </Card>

          <Card sx={{ mb: 3 }}>
            <SectionHeader
              icon={Coins}
              title="Facturation & devises"
              description="Taux de change en direct via API — devise par défaut et devises actives"
              color={colors.orange}
              bg={colors.orangeLight}
            />
            <FieldRow>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Devise par défaut</InputLabel>
                  <Select
                    value={form.devise_par_defaut || 'MAD'}
                    label="Devise par défaut"
                    onChange={(e) => handleDefaultDeviseChange(e.target.value)}
                  >
                    {(form.devises || []).map((d) => (
                      <MenuItem key={d.code} value={d.code}>{d.code} ({d.symbole})</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <CurrencyMultiSelect
                  baseDevise={baseDevise}
                  activeCodes={activeCodes}
                  devises={form.devises || []}
                  onChange={handleCurrenciesChange}
                  onRefreshRates={() => refreshRates()}
                  ratesLoading={ratesLoading}
                />
              </Grid>
            </FieldRow>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mt: 2.5, mb: 2 }}>
              <Box>
                <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.textLight, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Taux de change en direct
                </Typography>
                {form.taux_maj_le && (
                  <Typography sx={{ fontSize: 12, color: colors.textMuted, mt: 0.5 }}>
                    Dernière mise à jour : {new Date(form.taux_maj_le).toLocaleString('fr-FR')}
                    {form.taux_provider && ` · ${form.taux_provider}`}
                  </Typography>
                )}
              </Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={ratesLoading ? <CircularProgress size={14} color="inherit" /> : <RefreshCw size={16} />}
                onClick={() => refreshRates()}
                disabled={ratesLoading}
                sx={{ borderRadius: '10px' }}
              >
                {ratesLoading ? 'Actualisation...' : 'Actualiser les taux'}
              </Button>
            </Box>

            {ratesError && <Alert severity="error" sx={{ mb: 2, borderRadius: '12px' }}>{ratesError}</Alert>}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {(form.devises || []).map((d) => {
                const isBase = d.code === baseDevise;
                return (
                  <Box
                    key={d.code}
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', sm: 'auto 1fr auto' },
                      gap: 2,
                      p: 2,
                      borderRadius: '14px',
                      bgcolor: isBase ? colors.tealLight : 'rgba(255,255,255,0.35)',
                      border: `1px solid ${isBase ? 'rgba(20,184,166,0.25)' : 'rgba(255,255,255,0.5)'}`,
                      alignItems: 'center',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Chip label={d.code} size="small" sx={{ fontWeight: 700, bgcolor: isBase ? colors.teal : 'rgba(255,255,255,0.7)', color: isBase ? '#fff' : colors.textMuted }} />
                      <Typography sx={{ fontSize: 13, color: colors.textMuted }}>{d.symbole}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: 13, color: colors.text }}>
                      {isBase
                        ? 'Devise de référence (taux = 1)'
                        : Number(d.taux) > 0
                          ? `1 ${baseDevise} = ${Number(d.taux).toLocaleString('fr-FR', { maximumFractionDigits: 6 })} ${d.code}`
                          : 'Taux non chargé — cliquez sur « Actualiser les taux »'}
                    </Typography>
                    {!isBase && Number(d.taux) > 0 && (
                      <Typography sx={{ fontSize: 12, fontWeight: 600, color: colors.teal, textAlign: { sm: 'right' } }}>
                        {Number(d.taux) > 0 ? `≈ ${(1 / Number(d.taux)).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ${baseDevise} / ${d.code}` : '—'}
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Box>
          </Card>

          <Card sx={{ mb: 3 }}>
            <SectionHeader
              icon={Archive}
              title="Archivage"
              description="Durée avant qu'une facture passe en lecture seule"
              color={colors.violet}
              bg={colors.violetLight}
            />
            <Box sx={{ maxWidth: 280 }}>
              <TextField
                fullWidth type="number" label="Mois d'archivage"
                value={form.archive_months || 12}
                onChange={(e) => setForm({ ...form, archive_months: Number(e.target.value) })}
                inputProps={{ min: 1, max: 60 }}
                helperText="Les factures plus anciennes seront consultables dans Archives"
              />
            </Box>
          </Card>

          <Card>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
              <SectionHeader
                icon={Layers}
                title="Multi-société"
                description="Gérez plusieurs entités juridiques depuis un seul compte"
                color={colors.sky}
                bg={colors.skyLight}
              />
              <Button
                variant="contained"
                size="small"
                startIcon={<Plus size={16} />}
                onClick={handleAddSociete}
                sx={{ borderRadius: '10px', flexShrink: 0 }}
              >
                Ajouter
              </Button>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {(form.societes || []).map((s) => (
                <Box
                  key={s.id}
                  sx={{
                    p: 2.5,
                    borderRadius: '16px',
                    bgcolor: 'rgba(255,255,255,0.35)',
                    border: '1px solid rgba(255,255,255,0.55)',
                    transition: 'all 0.2s ease',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.5)' },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Box
                      sx={{
                        width: 38,
                        height: 38,
                        borderRadius: '12px',
                        background: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.sky} 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 14,
                      }}
                    >
                      {s.nom?.charAt(0) || 'S'}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 600, fontSize: 14, color: colors.text }}>{s.nom || 'Société'}</Typography>
                      <Typography sx={{ fontSize: 11, color: colors.textLight }}>{s.email}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <Tooltip title="Modifier">
                        <IconButton size="small" onClick={() => handleEditSociete(s)} sx={{ color: colors.textMuted }}>
                          <Edit2 size={16} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton size="small" onClick={() => handleDeleteSociete(s)} sx={{ color: colors.rose }}>
                          <Trash2 size={16} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1, mt: 2, pt: 2, borderTop: '1px solid rgba(148, 163, 184, 0.15)' }}>
                    <Box>
                      <Typography sx={{ fontSize: 11, color: colors.textLight, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Téléphone</Typography>
                      <Typography sx={{ fontSize: 13, color: colors.text, mt: 0.5 }}>{s.telephone || '—'}</Typography>
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: 11, color: colors.textLight, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Adresse</Typography>
                      <Typography sx={{ fontSize: 13, color: colors.text, mt: 0.5 }}>{s.adresse || '—'}</Typography>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </Card>
        </Grid>

        {/* Panneau aperçu */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Card sx={{ mb: 2.5, background: 'rgba(255,255,255,0.65)' }}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: colors.textLight, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 2 }}>
                Aperçu facture
              </Typography>
              <Box
                sx={{
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.6)',
                  boxShadow: '0 4px 24px rgba(15,23,42,0.06)',
                }}
              >
                <Box
                  sx={{
                    background: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.tealDark} 100%)`,
                    px: 2.5,
                    py: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  {logoPreview && (
                    <Box
                      component="img"
                      src={logoPreview}
                      alt="Logo"
                      sx={{
                        width: 40,
                        height: 40,
                        objectFit: 'contain',
                        borderRadius: '8px',
                        bgcolor: 'rgba(255,255,255,0.95)',
                        p: 0.5,
                      }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                  <Box>
                    <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>
                      {form.nom_entreprise || 'Votre entreprise'}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, mt: 0.5 }}>
                      FACTURE · FAC-2026-0001
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ bgcolor: 'rgba(255,255,255,0.9)', px: 2.5, py: 2 }}>
                  <PreviewRow icon={Mail} label="Email" value={form.email} />
                  <PreviewRow icon={Phone} label="Téléphone" value={form.telephone} />
                  <PreviewRow icon={MapPin} label="Adresse" value={form.adresse} />
                  <Divider sx={{ my: 1.5, borderColor: 'rgba(0,0,0,0.06)' }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography sx={{ fontSize: 12, color: colors.textMuted }}>Total TTC</Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: 18, color: colors.teal }}>
                      25 200 {form.devise_par_defaut || 'MAD'}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Card>

            <Card>
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: colors.textLight, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 2 }}>
                Résumé configuration
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[
                  { label: 'Sociétés', value: `${form.societes?.length || 0} entité(s)` },
                  { label: 'Devises', value: `${form.devises?.length || 0} devise(s)` },
                  { label: 'Archivage', value: `${form.archive_months || 12} mois` },
                  { label: 'Devise défaut', value: form.devise_par_defaut || 'MAD' },
                  ...(form.taux_maj_le ? [{ label: 'Taux MAJ', value: new Date(form.taux_maj_le).toLocaleDateString('fr-FR') }] : []),
                ].map((item) => (
                  <Box
                    key={item.label}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      py: 1,
                      px: 1.5,
                      borderRadius: '10px',
                      bgcolor: 'rgba(255,255,255,0.35)',
                    }}
                  >
                    <Typography sx={{ fontSize: 13, color: colors.textMuted }}>{item.label}</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{item.value}</Typography>
                  </Box>
                ))}
              </Box>
            </Card>
          </Box>
        </Grid>
      </Grid>

      <Box
        sx={{
          mt: 4,
          pt: 3,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CheckCircle2 size={16} color={colors.textLight} />
          <Typography sx={{ fontSize: 13, color: colors.textMuted }}>
            Les modifications s'appliquent à toutes les nouvelles factures
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Save size={17} />}
          onClick={handleSave}
          disabled={saving}
          sx={{ px: 3, py: 1.1, borderRadius: '12px' }}
        >
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </Box>

      <Snackbar open={saved} autoHideDuration={4000} onClose={() => setSaved(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" onClose={() => setSaved(false)} sx={{ borderRadius: '12px', fontWeight: 600 }}>
          Paramètres enregistrés avec succès
        </Alert>
      </Snackbar>

      <SocieteModal
        open={societeModal.open}
        onClose={() => setSocieteModal({ open: false, societe: null })}
        onSave={handleSaveSociete}
        societe={societeModal.societe}
      />

      {dialog}
    </Box>
  );
};

export default ParametresPage;
