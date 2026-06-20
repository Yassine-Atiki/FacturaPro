import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, Snackbar, Alert } from '@mui/material';
import Sidebar, { SIDEBAR_WIDTH } from './Sidebar';
import PageHeader from './PageHeader';
import MeshBackground from './MeshBackground';
import { useNotifications } from '../../context/NotificationContext';

const PAGE_META = {
  '/dashboard': { title: 'Mon Dashboard', subtitle: 'Vue d\'ensemble de vos factures' },
  '/admin/dashboard': { title: 'Dashboard Admin', subtitle: 'Statistiques globales de l\'activité' },
  '/clients': { title: 'Clients', subtitle: 'Gérez votre carnet de clients' },
  '/factures': { title: 'Factures', subtitle: 'Liste et suivi de vos factures' },
  '/factures/nouvelle': { title: 'Nouvelle facture', subtitle: 'Créer une facture multi-lignes' },
  '/archives': { title: 'Archives', subtitle: 'Factures archivées par année' },
  '/profil': { title: 'Mon profil', subtitle: 'Gérez vos informations personnelles et votre sécurité' },
  '/admin/articles': { title: 'Articles & Catégories', subtitle: 'Catalogue et taux de TVA' },
  '/admin/parametres': { title: 'Paramètres', subtitle: 'Identité, devises, archivage et entités juridiques' },
};

const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { toasts } = useNotifications();
  const basePath = location.pathname.split('/').slice(0, 3).join('/') || location.pathname;
  const meta = PAGE_META[location.pathname] || PAGE_META[basePath] || { title: 'FacturaPro' };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      <MeshBackground />
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <Box
        component="section"
        sx={{
          flex: 1,
          minWidth: 0,
          ml: { md: `${SIDEBAR_WIDTH}px` },
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box
          component="main"
          sx={{
            flex: 1,
            width: '100%',
            maxWidth: 1440,
            mx: 'auto',
            px: { xs: 2, md: 3 },
            pt: { xs: 2.5, md: 3 },
            pb: { xs: 3, md: 4 },
          }}
        >
          <PageHeader title={meta.title} subtitle={meta.subtitle} onMenuClick={() => setMobileOpen(true)} />
          <Outlet />
        </Box>
      </Box>
      {toasts.map((t) => (
        <Snackbar key={t.toastId} open anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
          <Alert
            severity="info"
            sx={{
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.8)',
              boxShadow: '0 8px 32px rgba(15,23,42,0.1)',
            }}
          >
            {t.message}
          </Alert>
        </Snackbar>
      ))}
    </Box>
  );
};

export default AppLayout;
