import { createTheme } from '@mui/material/styles';
import { colors, glassInput } from './glassStyles';

const theme = createTheme({
  palette: {
    primary: { main: colors.teal, dark: colors.tealDark, light: colors.tealLight, contrastText: '#FFFFFF' },
    secondary: { main: colors.orange, light: colors.orangeLight, contrastText: '#FFFFFF' },
    success: { main: '#34D399', light: 'rgba(52, 211, 153, 0.15)', dark: '#059669' },
    warning: { main: '#FBBF24', light: 'rgba(251, 191, 36, 0.15)', dark: '#D97706' },
    error: { main: '#F43F5E', light: colors.roseLight, dark: '#E11D48' },
    background: { default: 'transparent', paper: 'rgba(255,255,255,0.58)' },
    text: { primary: colors.text, secondary: colors.textMuted, disabled: colors.textLight },
    divider: 'rgba(255, 255, 255, 0.4)',
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontSize: '28px', fontWeight: 700, color: colors.text, letterSpacing: '-0.02em' },
    h2: { fontSize: '22px', fontWeight: 700, color: colors.text, letterSpacing: '-0.02em' },
    h3: { fontSize: '16px', fontWeight: 600, color: colors.text },
    body1: { fontSize: '14px', color: colors.textMuted },
    body2: { fontSize: '13px', color: colors.textMuted },
    caption: { fontSize: '11px', color: colors.textLight, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: 'transparent' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '9px 18px',
          boxShadow: 'none',
          transition: 'all 0.2s ease',
        },
        containedPrimary: {
          background: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.tealDark} 100%)`,
          boxShadow: '0 4px 14px rgba(20, 184, 166, 0.3)',
          '&:hover': {
            background: `linear-gradient(135deg, ${colors.tealDark} 0%, #0F766E 100%)`,
            boxShadow: '0 6px 20px rgba(20, 184, 166, 0.35)',
          },
        },
        outlined: {
          borderColor: 'rgba(255, 255, 255, 0.7)',
          background: 'rgba(255, 255, 255, 0.4)',
          backdropFilter: 'blur(8px)',
          color: colors.text,
          '&:hover': {
            borderColor: colors.teal,
            background: 'rgba(255, 255, 255, 0.6)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          background: 'rgba(255, 255, 255, 0.58)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.72)',
          boxShadow: '0 8px 32px rgba(15, 23, 42, 0.05)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '14px 18px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
          fontSize: 14,
        },
        head: {
          color: colors.textLight,
          fontWeight: 600,
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.35)' },
          '&:last-child td': { borderBottom: 0 },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 9999, fontSize: 12 },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: glassInput,
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255, 255, 255, 0.8)',
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { backdropFilter: 'blur(8px)', backgroundColor: 'rgba(15, 23, 42, 0.25)' },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.45)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          color: colors.text,
          borderBottom: '1px solid rgba(255, 255, 255, 0.5)',
          boxShadow: 'none',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          background: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.8)',
          borderRadius: 14,
          boxShadow: '0 12px 40px rgba(15, 23, 42, 0.1)',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: colors.teal, height: 3, borderRadius: 3 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: 14,
          '&.Mui-selected': { color: colors.teal },
        },
      },
    },
  },
});

export default theme;
