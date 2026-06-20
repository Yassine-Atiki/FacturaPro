import { Card as MuiCard, CardContent } from '@mui/material';
import { glass } from '../../theme/glassStyles';

const Card = ({ children, hover = false, onClick, noPadding = false, sx = {}, ...props }) => (
  <MuiCard
    onClick={onClick}
    sx={{
      ...glass,
      borderRadius: '20px',
      transition: 'all 0.25s ease',
      cursor: onClick ? 'pointer' : 'default',
      ...(hover && {
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 16px 48px rgba(15, 23, 42, 0.08)',
          background: 'rgba(255, 255, 255, 0.68)',
        },
      }),
      ...sx,
    }}
    {...props}
  >
    <CardContent sx={{ p: noPadding ? 0 : 2.5, '&:last-child': { pb: noPadding ? 0 : 2.5 } }}>
      {children}
    </CardContent>
  </MuiCard>
);

export default Card;
