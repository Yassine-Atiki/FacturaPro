import {
  Box, List, ListItemButton, ListItemIcon, ListItemText, Typography,
  Avatar, IconButton, Drawer, useMediaQuery, useTheme,
} from '@mui/material';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, Package, Settings, Archive, LogOut, Receipt, LayoutGrid,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../hooks/useConfirm';
import { getProfilePhotoUrl } from '../../utils/assets';
import { glassSidebar, colors } from '../../theme/glassStyles';

const SIDEBAR_WIDTH = 268;

const NavSection = ({ title, children }) => (
  <Box sx={{ mb: 1 }}>
    <Typography
      sx={{
        px: 2,
        py: 1,
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: '0.1em',
        color: colors.textLight,
        textTransform: 'uppercase',
      }}
    >
      {title}
    </Typography>
    {children}
  </Box>
);

const NavItem = ({ to, icon: Icon, label, onNavigate, end = false }) => (
  <ListItemButton
    component={NavLink}
    to={to}
    end={end}
    onClick={onNavigate}
    sx={{
      mx: 1.5,
      borderRadius: '12px',
      mb: 0.25,
      py: 1,
      transition: 'all 0.2s ease',
      color: colors.textMuted,
      '& .MuiListItemIcon-root': { color: colors.textLight, minWidth: 36 },
      '&.active': {
        bgcolor: 'rgba(255, 255, 255, 0.65)',
        color: colors.teal,
        boxShadow: '0 2px 12px rgba(15, 23, 42, 0.04)',
        '& .MuiListItemIcon-root': { color: colors.teal },
      },
      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.4)' },
    }}
  >
    <ListItemIcon><Icon size={18} strokeWidth={1.75} /></ListItemIcon>
    <ListItemText primary={label} primaryTypographyProps={{ fontSize: 13.5, fontWeight: 500 }} />
  </ListItemButton>
);

const SidebarContent = ({ onNavigate }) => {
  const { user, logout, isAdmin } = useAuth();
  const { confirm, dialog } = useConfirm();
  const navigate = useNavigate();
  const [photoError, setPhotoError] = useState(false);

  const profilePhoto = getProfilePhotoUrl(user);
  const showPhoto = profilePhoto?.trim() && !photoError;

  const handleLogout = async () => {
    const ok = await confirm({
      title: 'Se déconnecter ?',
      message: 'Votre session sera fermée. Vous devrez vous reconnecter pour accéder à FacturaPro.',
      confirmLabel: 'Déconnexion',
      cancelLabel: 'Annuler',
    });
    if (!ok) return;
    await logout();
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', ...glassSidebar }}>
      <Box sx={{ p: 2.5, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: '10px',
              background: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.tealDark} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(20, 184, 166, 0.35)',
            }}
          >
            <LayoutGrid size={17} color="#fff" strokeWidth={2} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 16, color: colors.text, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
              FacturaPro
            </Typography>
            <Typography sx={{ fontSize: 10, color: colors.textLight, fontWeight: 500 }}>
              Gestion de facturation
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', py: 0.5 }}>
        <NavSection title="Tableaux de bord">
          <List disablePadding>
            <NavItem
              to={isAdmin ? '/admin/dashboard' : '/dashboard'}
              icon={LayoutDashboard}
              label="Dashboard"
              onNavigate={onNavigate}
            />
          </List>
        </NavSection>

        <NavSection title="Facturation">
          <List disablePadding>
            <NavItem to="/factures" icon={FileText} label="Factures" onNavigate={onNavigate} end />
            {!isAdmin && <NavItem to="/factures/nouvelle" icon={Receipt} label="Nouvelle facture" onNavigate={onNavigate} />}
            <NavItem to="/clients" icon={Users} label="Clients" onNavigate={onNavigate} />
            <NavItem to="/archives" icon={Archive} label="Archives" onNavigate={onNavigate} />
          </List>
        </NavSection>

        {isAdmin && (
          <NavSection title="Administration">
            <List disablePadding>
              <NavItem to="/factures" icon={FileText} label="Validation factures" onNavigate={onNavigate} />
              <NavItem to="/admin/articles" icon={Package} label="Articles" onNavigate={onNavigate} />
              <NavItem to="/admin/parametres" icon={Settings} label="Paramètres" onNavigate={onNavigate} />
            </List>
          </NavSection>
        )}
      </Box>

      <Box sx={{ p: 2, borderTop: '1px solid rgba(255, 255, 255, 0.45)' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            p: 1.5,
            borderRadius: '14px',
            bgcolor: 'rgba(255, 255, 255, 0.4)',
          }}
        >
          <Avatar
            src={showPhoto ? profilePhoto : undefined}
            slotProps={{ img: { onError: () => setPhotoError(true) } }}
            sx={{
              width: 34,
              height: 34,
              background: showPhoto ? '#fff' : `linear-gradient(135deg, ${colors.teal} 0%, ${colors.sky} 100%)`,
              fontSize: 13,
              fontWeight: 700,
              objectFit: 'cover',
              '& img': { objectFit: 'cover' },
            }}
          >
            {!showPhoto && user?.nom?.charAt(0)}
          </Avatar>
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: colors.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.nom}
            </Typography>
            <Typography sx={{ fontSize: 11, color: colors.textLight, textTransform: 'capitalize' }}>
              {user?.role}
            </Typography>
          </Box>
          <IconButton size="small" onClick={handleLogout} sx={{ color: colors.textMuted }}>
            <LogOut size={16} />
          </IconButton>
        </Box>
      </Box>
      {dialog}
    </Box>
  );
};

const Sidebar = ({ mobileOpen, onMobileClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  if (isMobile) {
    return (
      <Drawer
        open={mobileOpen}
        onClose={onMobileClose}
        PaperProps={{ sx: { width: SIDEBAR_WIDTH, ...glassSidebar, boxShadow: '8px 0 40px rgba(15,23,42,0.08)' } }}
      >
        <SidebarContent onNavigate={onMobileClose} />
      </Drawer>
    );
  }

  return (
    <Box
      component="nav"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 1200,
      }}
    >
      <SidebarContent />
    </Box>
  );
};

export { SIDEBAR_WIDTH };
export default Sidebar;
