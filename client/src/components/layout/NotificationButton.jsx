import { useState } from 'react';
import { IconButton, Badge, Menu, MenuItem, Divider, Typography, Box } from '@mui/material';
import { Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { colors } from '../../theme/glassStyles';

const NotificationButton = () => {
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [anchorEl, setAnchorEl] = useState(null);

  return (
    <>
      <IconButton
        size="small"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{ color: colors.textMuted }}
      >
        <Badge
          badgeContent={unreadCount}
          sx={{ '& .MuiBadge-badge': { bgcolor: colors.teal, fontSize: 10, minWidth: 16, height: 16 } }}
        >
          <Bell size={18} />
        </Badge>
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{ sx: { minWidth: 300, mt: 1 } }}
      >
        <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>Notifications</Typography>
          {unreadCount > 0 && (
            <Typography
              sx={{ fontSize: 12, color: colors.teal, cursor: 'pointer', fontWeight: 600 }}
              onClick={markAllRead}
            >
              Tout marquer lu
            </Typography>
          )}
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.5)' }} />
        {notifications.length === 0 ? (
          <MenuItem disabled sx={{ fontSize: 13 }}>Aucune notification</MenuItem>
        ) : (
          notifications.slice(0, 8).map((n) => (
            <MenuItem key={n.id} sx={{ whiteSpace: 'normal', py: 1.5, opacity: n.read ? 0.55 : 1 }}>
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: n.read ? 400 : 600 }}>{n.message}</Typography>
                <Typography sx={{ fontSize: 11, color: colors.textLight }}>
                  {new Date(n.date).toLocaleString('fr-FR')}
                </Typography>
              </Box>
            </MenuItem>
          ))
        )}
      </Menu>
    </>
  );
};

export default NotificationButton;
