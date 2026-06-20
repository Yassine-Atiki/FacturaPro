/** Styles glassmorphism partagés — inspiration Linear Admin */

export const colors = {
  teal: '#14B8A6',
  tealDark: '#0D9488',
  tealLight: 'rgba(20, 184, 166, 0.12)',
  orange: '#F97316',
  orangeLight: 'rgba(249, 115, 22, 0.12)',
  rose: '#F43F5E',
  roseLight: 'rgba(244, 63, 94, 0.1)',
  violet: '#8B5CF6',
  violetLight: 'rgba(139, 92, 246, 0.1)',
  sky: '#0EA5E9',
  skyLight: 'rgba(14, 165, 233, 0.12)',
  text: '#1E293B',
  textMuted: '#64748B',
  textLight: '#94A3B8',
};

export const glass = {
  background: 'rgba(255, 255, 255, 0.58)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.72)',
  boxShadow: '0 8px 32px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255,255,255,0.8)',
};

export const glassStrong = {
  ...glass,
  background: 'rgba(255, 255, 255, 0.72)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
};

export const glassSidebar = {
  background: 'rgba(255, 255, 255, 0.45)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  borderRight: '1px solid rgba(255, 255, 255, 0.5)',
};

export const glassInput = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(8px)',
    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.6)' },
    '&:hover fieldset': { borderColor: 'rgba(20, 184, 166, 0.4)' },
    '&.Mui-focused fieldset': { borderColor: colors.teal, borderWidth: 1 },
  },
};

export const chartColors = {
  primary: '#14B8A6',
  secondary: '#5EEAD4',
  orange: '#FB923C',
  green: '#34D399',
  grid: 'rgba(148, 163, 184, 0.15)',
};
