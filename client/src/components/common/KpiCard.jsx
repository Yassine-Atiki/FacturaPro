import { Box, Typography } from '@mui/material';
import { TrendingUp, TrendingDown } from 'lucide-react';
import Card from './Card';
import { colors } from '../../theme/glassStyles';

const KpiCard = ({ icon: Icon, label, value, trend, trendLabel, color = colors.teal, bgColor = colors.tealLight }) => (
  <Card>
    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '14px',
            bgcolor: bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={20} color={color} strokeWidth={2} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: { xs: 22, sm: 26 },
              fontWeight: 700,
              color: colors.text,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
            }}
            noWrap
          >
            {value}
          </Typography>
          <Typography sx={{ fontSize: 12, color: colors.textMuted, mt: 0.5, fontWeight: 500 }}>
            {label}
          </Typography>
        </Box>
      </Box>
      {trend !== undefined && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.3,
            px: 1,
            py: 0.4,
            borderRadius: 9999,
            bgcolor: trend >= 0 ? 'rgba(52, 211, 153, 0.15)' : colors.roseLight,
            color: trend >= 0 ? '#059669' : colors.rose,
            fontSize: 11,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trend >= 0 ? '+' : ''}{trend}%
        </Box>
      )}
    </Box>
    {trendLabel && trend === undefined && (
      <Typography sx={{ fontSize: 11, color: colors.textLight, mt: 1.5 }}>{trendLabel}</Typography>
    )}
  </Card>
);

export default KpiCard;
