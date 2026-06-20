import { Typography, Box, IconButton } from '@mui/material';
import { Menu as MenuIcon } from 'lucide-react';
import { colors } from '../../theme/glassStyles';
import NotificationButton from './NotificationButton';
import ProfileButton from './ProfileButton';

const PageHeader = ({ title, subtitle, onMenuClick }) => (
  <Box
    sx={{
      mb: { xs: 2.5, md: 3 },
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 2,
    }}
  >
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {onMenuClick && (
          <IconButton
            onClick={onMenuClick}
            sx={{ display: { md: 'none' }, color: colors.textMuted, ml: -1 }}
          >
            <MenuIcon size={20} />
          </IconButton>
        )}
        <Typography
          component="h1"
          sx={{
            fontSize: { xs: 22, md: 26 },
            fontWeight: 700,
            color: colors.text,
            letterSpacing: '-0.03em',
            lineHeight: 1.2,
          }}
        >
          {title}
        </Typography>
      </Box>
      {subtitle && (
        <Typography sx={{ fontSize: 14, color: colors.textMuted, mt: 0.5, pl: { xs: onMenuClick ? 5 : 0, md: 0 } }}>
          {subtitle}
        </Typography>
      )}
    </Box>
    <Box sx={{ pt: 0.5, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
      <NotificationButton />
      <ProfileButton />
    </Box>
  </Box>
);

export default PageHeader;
