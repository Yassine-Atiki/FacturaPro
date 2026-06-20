import { Box, CircularProgress, Typography } from '@mui/material';
import { colors } from '../../theme/glassStyles';

export const LoadingState = ({ message = 'Chargement...' }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8, gap: 2 }}>
    <CircularProgress size={34} sx={{ color: colors.teal }} />
    <Typography sx={{ color: colors.textLight, fontSize: 13 }}>{message}</Typography>
  </Box>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8, gap: 1.5 }}>
    {Icon && (
      <Box
        sx={{
          width: 60,
          height: 60,
          borderRadius: '16px',
          bgcolor: colors.tealLight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 1,
        }}
      >
        <Icon size={26} color={colors.teal} strokeWidth={1.75} />
      </Box>
    )}
    <Typography sx={{ fontWeight: 700, fontSize: 17, color: colors.text }}>{title}</Typography>
    <Typography sx={{ color: colors.textMuted, fontSize: 13, textAlign: 'center', maxWidth: 360 }}>{description}</Typography>
    {action}
  </Box>
);

export const ErrorState = ({ message, onRetry }) => (
  <Box sx={{ textAlign: 'center', py: 6 }}>
    <Typography sx={{ color: colors.rose, mb: 2 }}>{message}</Typography>
    {onRetry && <button onClick={onRetry}>Réessayer</button>}
  </Box>
);
