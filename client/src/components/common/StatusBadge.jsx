import { Box } from '@mui/material';
import { STATUT_CONFIG } from '../../utils/facturation';

const StatusBadge = ({ statut }) => {
  const config = STATUT_CONFIG[statut] || STATUT_CONFIG.en_attente;
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        px: 1.25,
        py: 0.35,
        borderRadius: 9999,
        bgcolor: config.bg,
        color: config.text,
        fontSize: 11,
        fontWeight: 700,
        border: '1px solid rgba(255,255,255,0.5)',
      }}
    >
      {config.label}
    </Box>
  );
};

export default StatusBadge;
