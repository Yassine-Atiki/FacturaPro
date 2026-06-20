import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, TextField, MenuItem, Select, FormControl, InputLabel, Typography, IconButton, Divider,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { Plus, Trash2, Save } from 'lucide-react';
import SignatureCanvas from 'react-signature-canvas';
import QRCode from 'qrcode';
import { useClients } from '../../hooks/useClients';
import { useCatalogue } from '../../hooks/useCatalogue';
import { factureService } from '../../services';
import Card from '../../components/common/Card';
import { calculateFacture, formatCurrency, METHODE_LABELS } from '../../utils/facturation';
import { colors } from '../../theme/glassStyles';
import { LoadingState } from '../../components/common/States';

const emptyLine = () => ({ article_id: '', designation: '', quantite: 1, prix_unitaire: 0, remise: 0, categorie_id: null });

const FactureFormPage = () => {
  const navigate = useNavigate();
  const { clients, loading: clientsLoading } = useClients();
  const { articles, categories, parametres, loading: catLoading } = useCatalogue();
  const sigRef = useRef(null);

  const [clientId, setClientId] = useState('');
  const [methode, setMethode] = useState('simple');
  const [remiseGlobale, setRemiseGlobale] = useState(0);
  const [devise, setDevise] = useState('MAD');
  const [societeId, setSocieteId] = useState('soc1');
  const [lines, setLines] = useState([emptyLine()]);
  const [calcul, setCalcul] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (parametres) setDevise(parametres.devise_par_defaut || 'MAD');
  }, [parametres]);

  useEffect(() => {
    const validLines = lines.filter((l) => l.designation && l.quantite > 0);
    if (validLines.length) setCalcul(calculateFacture(validLines, methode, remiseGlobale, categories));
    else setCalcul(null);
  }, [lines, methode, remiseGlobale, categories]);

  const addLine = () => setLines([...lines, emptyLine()]);
  const removeLine = (i) => setLines(lines.filter((_, idx) => idx !== i));

  const updateLine = (i, field, value) => {
    const updated = [...lines];
    updated[i] = { ...updated[i], [field]: value };
    if (field === 'article_id' && value) {
      const art = articles.find((a) => a.id === value);
      if (art) {
        updated[i].designation = art.designation;
        updated[i].prix_unitaire = art.prix_unitaire;
        updated[i].categorie_id = art.categorie_id;
        updated[i].tva_taux = categories.find((c) => c.id === art.categorie_id)?.tva;
      }
    }
    setLines(updated);
  };

  const handleSubmit = async () => {
    if (!clientId) return alert('Sélectionnez un client');
    setSaving(true);
    try {
      const signature = sigRef.current?.isEmpty() ? '' : sigRef.current.toDataURL();
      const qr_code = await QRCode.toDataURL(`${window.location.origin}/verify/PENDING`, { width: 100 });
      await factureService.create({
        client_id: clientId,
        articles: lines.filter((l) => l.designation),
        methode_facturation: methode,
        remise_globale: remiseGlobale,
        devise,
        societe_id: societeId,
        signature,
        qr_code,
      });
      navigate('/factures');
    } finally {
      setSaving(false);
    }
  };

  if (clientsLoading || catLoading) return <LoadingState />;

  const devises = parametres?.devises || [{ code: 'MAD' }, { code: 'EUR' }, { code: 'USD' }];
  const societes = parametres?.societes || [];

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ mb: 3 }}>
            <Typography sx={{ fontWeight: 600, mb: 3 }}>Informations générales</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Client</InputLabel>
                  <Select value={clientId} label="Client" onChange={(e) => setClientId(e.target.value)}>
                    {clients.map((c) => <MenuItem key={c._id} value={c._id}>{c.nom}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth>
                  <InputLabel>Méthode de facturation</InputLabel>
                  <Select value={methode} label="Méthode de facturation" onChange={(e) => setMethode(e.target.value)}>
                    {Object.entries(METHODE_LABELS).map(([k, v]) => <MenuItem key={k} value={k}>{v}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth>
                  <InputLabel>Devise</InputLabel>
                  <Select value={devise} label="Devise" onChange={(e) => setDevise(e.target.value)}>
                    {devises.map((d) => <MenuItem key={d.code} value={d.code}>{d.code} ({d.symbole || d.code})</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <FormControl fullWidth>
                  <InputLabel>Société</InputLabel>
                  <Select value={societeId} label="Société" onChange={(e) => setSocieteId(e.target.value)}>
                    {societes.map((s) => <MenuItem key={s.id} value={s.id}>{s.nom}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              {methode === 'remise_globale' && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField fullWidth type="number" label="Remise globale (%)" value={remiseGlobale} onChange={(e) => setRemiseGlobale(Number(e.target.value))} inputProps={{ min: 0, max: 100 }} />
                </Grid>
              )}
            </Grid>
          </Card>

          <Card>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography sx={{ fontWeight: 600 }}>Articles</Typography>
              <Button size="small" startIcon={<Plus size={16} />} onClick={addLine}>Ajouter une ligne</Button>
            </Box>
            {lines.map((line, i) => (
              <Box key={i} sx={{ mb: 2, p: 2, bgcolor: 'rgba(255,255,255,0.4)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.5)' }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-start' }}>
                  <FormControl size="small" sx={{ flex: '1 1 200px', minWidth: { xs: '100%', sm: 180 } }}>
                    <InputLabel>Article</InputLabel>
                    <Select value={line.article_id} label="Article" onChange={(e) => updateLine(i, 'article_id', e.target.value)}>
                      <MenuItem value="">Manuel</MenuItem>
                      {articles.map((a) => <MenuItem key={a.id} value={a.id}>{a.designation}</MenuItem>)}
                    </Select>
                  </FormControl>
                  <TextField
                    size="small"
                    label="Désignation"
                    value={line.designation}
                    onChange={(e) => updateLine(i, 'designation', e.target.value)}
                    sx={{ flex: '1 1 200px', minWidth: { xs: '100%', sm: 160 } }}
                  />
                  <TextField
                    size="small"
                    type="number"
                    label="Quantité"
                    value={line.quantite}
                    onChange={(e) => updateLine(i, 'quantite', Number(e.target.value))}
                    slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 1 } }}
                    sx={{ flex: '0 0 120px', width: 120, minWidth: 120 }}
                  />
                  <TextField
                    size="small"
                    type="number"
                    label="Prix"
                    value={line.prix_unitaire}
                    onChange={(e) => updateLine(i, 'prix_unitaire', Number(e.target.value))}
                    slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 0, step: 0.01 } }}
                    sx={{ flex: '0 0 120px', width: 120, minWidth: 120 }}
                  />
                  {methode === 'remise_ligne' && (
                    <TextField
                      size="small"
                      type="number"
                      label="Remise %"
                      value={line.remise}
                      onChange={(e) => updateLine(i, 'remise', Number(e.target.value))}
                      slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: 0, max: 100 } }}
                      sx={{ flex: '0 0 110px', width: 110, minWidth: 110 }}
                    />
                  )}
                  <IconButton
                    onClick={() => removeLine(i)}
                    disabled={lines.length === 1}
                    sx={{ alignSelf: 'center', ml: 'auto' }}
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Card>

          <Card sx={{ mt: 3 }}>
            <Typography sx={{ fontWeight: 600, mb: 2 }}>Signature numérique</Typography>
            <Box sx={{ border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', bgcolor: '#fff' }}>
              <SignatureCanvas ref={sigRef} canvasProps={{ width: 500, height: 150, style: { width: '100%', height: 150 } }} />
            </Box>
            <Button size="small" sx={{ mt: 1 }} onClick={() => sigRef.current?.clear()}>Effacer</Button>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ position: 'sticky', top: 24 }}>
            <Typography sx={{ fontWeight: 600, mb: 2 }}>Récapitulatif</Typography>
            {calcul ? (
              <>
                {calcul.lignes.map((l, i) => (
                  <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, fontSize: 13 }}>
                    <span style={{ color: '#475569' }}>{l.designation}</span>
                    <span style={{ fontWeight: 600 }}>{formatCurrency(l.totalLigne ?? l.sousTotal, devise)}</span>
                  </Box>
                ))}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}><span>Total HT</span><strong>{formatCurrency(calcul.total_ht, devise)}</strong></Box>
                {calcul.remise_globale_montant > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, color: '#10B981' }}><span>Remise</span><span>-{formatCurrency(calcul.remise_globale_montant, devise)}</span></Box>
                )}
                {calcul.tva_detail?.map((t) => (
                  <Box key={t.taux} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}><span>TVA {t.taux}%</span><span>{formatCurrency(t.montant, devise)}</span></Box>
                ))}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', p: 2, bgcolor: colors.tealLight, borderRadius: '14px', mt: 2, border: '1px solid rgba(20,184,166,0.15)' }}>
                  <span style={{ fontWeight: 700, color: colors.teal }}>Total TTC</span>
                  <strong style={{ fontSize: 20, color: colors.teal }}>{formatCurrency(calcul.total_ttc, devise)}</strong>
                </Box>
              </>
            ) : (
              <Typography color="text.disabled">Ajoutez des articles pour voir le calcul</Typography>
            )}
            <Button fullWidth variant="contained" startIcon={<Save size={18} />} onClick={handleSubmit} disabled={saving || !calcul} sx={{ mt: 3, py: 1.5 }}>
              {saving ? 'Enregistrement...' : 'Créer la facture'}
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default FactureFormPage;
