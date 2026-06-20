import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Box, Typography } from '@mui/material';
import { X } from 'lucide-react';
import { colors, glassStrong } from '../../theme/glassStyles';

const Modal = ({ open, onClose, title, subtitle, children, actions, maxWidth = 'sm' }) => (
  <Dialog
    open={open}
    onClose={onClose}
    maxWidth={maxWidth}
    fullWidth
    PaperProps={{
      sx: {
        ...glassStrong,
        borderRadius: '20px',
        animation: open ? 'modalIn 0.2s ease' : 'none',
        '@keyframes modalIn': {
          from: { opacity: 0, transform: 'scale(0.96)' },
          to: { opacity: 1, transform: 'scale(1)' },
        },
      },
    }}
  >
    <DialogTitle sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', pb: subtitle ? 0.5 : 1, pt: 2.5, px: 3 }}>
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: 18, color: colors.text, letterSpacing: '-0.02em', lineHeight: 1.3 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ fontSize: 13, color: colors.textMuted, mt: 0.5, lineHeight: 1.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      <IconButton onClick={onClose} size="small" sx={{ color: colors.textMuted, mt: -0.5 }}><X size={18} /></IconButton>
    </DialogTitle>
    <DialogContent sx={{ px: 3, pt: 2, pb: 1 }}>{children}</DialogContent>
    {actions && (
      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1.5 }}>
        {actions}
      </DialogActions>
    )}
  </Dialog>
);

export default Modal;
