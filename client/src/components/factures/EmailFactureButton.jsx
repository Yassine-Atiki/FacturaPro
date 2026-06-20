import { useState } from 'react';
import { IconButton, Button, Tooltip, CircularProgress, Box } from '@mui/material';
import { Mail, Send, X } from 'lucide-react';
import { factureService } from '../../services';
import { generateLightweightPDFBuffer } from '../../utils/pdfLight';
import { useCatalogue } from '../../hooks/useCatalogue';
import Modal from '../common/Modal';
import { colors } from '../../theme/glassStyles';

const EmailFactureButton = ({ facture, onSuccess, variant = 'icon' }) => {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const { parametres } = useCatalogue();

  const handleSend = async () => {
    if (!facture.client_id?.email) {
      setError('Le client n\'a pas d\'adresse email');
      return;
    }

    setSending(true);
    setError('');
    try {
      console.log('🔄 Génération du PDF léger...');
      // Generate lightweight PDF (no images, B&W)
      const pdfBase64 = await generateLightweightPDFBuffer(facture, parametres);
      console.log('✅ PDF généré, taille:', (pdfBase64.length / 1024).toFixed(2), 'KB');
      
      console.log('📧 Envoi au serveur...');
      // Send to server
      await factureService.sendEmail(facture._id, pdfBase64);
      console.log('✅ Email envoyé avec succès');
      
      setOpen(false);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('❌ Erreur:', err);
      setError(err.response?.data?.message || err.message || 'Erreur lors de l\'envoi');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {variant === 'icon' ? (
        <Tooltip title="Envoyer par email">
          <IconButton size="small" onClick={() => setOpen(true)} sx={{ color: colors.textMuted }}>
            <Mail size={18} />
          </IconButton>
        </Tooltip>
      ) : (
        <Button
          variant="outlined"
          startIcon={<Mail size={18} />}
          onClick={() => setOpen(true)}
          sx={{ borderRadius: '10px' }}
        >
          Envoyer par email
        </Button>
      )}

      <Modal open={open} onClose={() => !sending && setOpen(false)} title="Envoyer la facture par email">
        <div style={{ marginBottom: 24 }}>
          <p style={{ marginBottom: 12, fontSize: 14, color: colors.text }}>
            Cette facture sera envoyée par email au client :
          </p>
          <div style={{ 
            background: colors.tealLight, 
            padding: 16, 
            borderRadius: 8,
            marginBottom: 16,
          }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: colors.text }}>
              {facture.client_id?.nom}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: colors.textMuted }}>
              {facture.client_id?.email || 'Aucune adresse email'}
            </p>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: colors.textMuted }}>
            Le PDF de la facture <strong>{facture.numero}</strong> sera joint à l'email.
          </p>
          {error && (
            <div style={{ 
              marginTop: 16,
              padding: 12,
              background: colors.roseLight,
              color: colors.rose,
              borderRadius: 8,
              fontSize: 13,
            }}>
              {error}
            </div>
          )}
        </div>
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', gap: 1, mt: 3 }}>
          <Button
            variant="text"
            startIcon={<X size={16} />}
            onClick={() => setOpen(false)}
            disabled={sending}
            sx={{ minWidth: 108, borderRadius: '12px' }}
          >
            Annuler
          </Button>
          <Button
            variant="contained"
            startIcon={sending ? <CircularProgress size={16} color="inherit" /> : <Send size={16} />}
            onClick={handleSend}
            disabled={sending || !facture.client_id?.email}
            sx={{ minWidth: 128, borderRadius: '12px' }}
          >
            {sending ? 'Envoi en cours...' : 'Envoyer par email'}
          </Button>
        </Box>
      </Modal>
    </>
  );
};

export default EmailFactureButton;
