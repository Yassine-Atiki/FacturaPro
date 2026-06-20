import { Dialog, DialogContent, Box, Typography, Button, CircularProgress } from '@mui/material';
import { AlertTriangle } from 'lucide-react';
import { colors, glassStrong } from '../../theme/glassStyles';

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirmer la suppression',
  message = 'Cette action est irréversible.',
  confirmLabel = 'Supprimer',
  cancelLabel = 'Annuler',
  loading = false,
}) => (
  <Dialog
    open={open}
    onClose={loading ? undefined : onClose}
    maxWidth="xs"
    fullWidth
    PaperProps={{
      sx: {
        ...glassStrong,
        borderRadius: '20px',
        animation: open ? 'confirmIn 0.22s ease' : 'none',
        '@keyframes confirmIn': {
          from: { opacity: 0, transform: 'scale(0.95) translateY(8px)' },
          to: { opacity: 1, transform: 'scale(1) translateY(0)' },
        },
      },
    }}
  >
    <DialogContent sx={{ textAlign: 'center', pt: 4, pb: 2.5, px: 3 }}>
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '16px',
          bgcolor: colors.roseLight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto',
          mb: 2,
        }}
      >
        <AlertTriangle size={26} color={colors.rose} strokeWidth={2.25} />
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: 18, color: colors.text, mb: 1, letterSpacing: '-0.02em' }}>
        {title}
      </Typography>
      <Typography sx={{ fontSize: 14, color: colors.textMuted, lineHeight: 1.65 }}>
        {message}
      </Typography>
    </DialogContent>
    <Box sx={{ display: 'flex', gap: 1.5, px: 3, pb: 3 }}>
      <Button fullWidth variant="outlined" onClick={onClose} disabled={loading}>
        {cancelLabel}
      </Button>
      <Button
        fullWidth
        variant="contained"
        onClick={onConfirm}
        disabled={loading}
        sx={{
          bgcolor: colors.rose,
          boxShadow: '0 4px 14px rgba(244, 63, 94, 0.3)',
          '&:hover': { bgcolor: '#E11D48', boxShadow: '0 6px 18px rgba(244, 63, 94, 0.35)' },
        }}
      >
        {loading ? <CircularProgress size={20} color="inherit" /> : confirmLabel}
      </Button>
    </Box>
  </Dialog>
);

export default ConfirmDialog;
