import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Alert, InputAdornment, IconButton } from '@mui/material';
import Grid from '@mui/material/Grid';
import { Formik, Form } from 'formik';
import { Eye, EyeOff, LayoutGrid, FileText, CheckCircle, Wallet, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { loginSchema } from '../../utils/validation';
import { colors } from '../../theme/glassStyles';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@facturapro.ma', password: 'admin123', desc: 'Gestion complète' },
  { label: 'User', email: 'user@facturapro.ma', password: 'user123', desc: 'Saisie et suivi' },
];

const Showcase = () => (
  <Box
    sx={{
      display: { xs: 'none', md: 'flex' },
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      height: '100vh',
      overflow: 'hidden',
      background: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.tealDark} 100%)`,
      color: '#fff',
      p: 6,
    }}
  >
    {/* Decorative background elements */}
    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.15 }}>
      <Box sx={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)', top: '-15%', right: '-15%' }} />
      <Box sx={{ position: 'absolute', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)', bottom: '-20%', left: '-20%' }} />
    </Box>

    <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 520, w: '100%' }}>
      <Typography sx={{ fontSize: { md: 36, lg: 44 }, fontWeight: 800, mb: 2, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
        Pilotez votre facturation en toute simplicité
      </Typography>
      <Typography sx={{ fontSize: 18, color: 'rgba(255,255,255,0.8)', mb: 8, lineHeight: 1.5 }}>
        Créez, envoyez et suivez vos factures en temps réel. Une interface intelligente pensée pour les professionnels en 2026.
      </Typography>

      {/* Floating UI Elements indicating billing */}
      <Box sx={{ position: 'relative', height: 280, width: '100%' }}>
        {/* Main Invoice Card */}
        <Box
          sx={{
            position: 'absolute',
            top: 20,
            left: '5%',
            width: '90%',
            background: 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(16px)',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.3)',
            p: 3,
            boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
            transform: 'rotate(-2deg)',
            transition: 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            '&:hover': { transform: 'rotate(0deg) scale(1.02)' },
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box sx={{ p: 1.2, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)' }}>
                <FileText size={24} color="#fff" />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 16, fontWeight: 700 }}>Facture FAC-2026-042</Typography>
                <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>Tech Solutions S.A.R.L</Typography>
              </Box>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography sx={{ fontSize: 22, fontWeight: 800 }}>45 000 MAD</Typography>
              <Box sx={{ display: 'inline-flex', px: 1.5, py: 0.5, borderRadius: '12px', bgcolor: 'rgba(52, 211, 153, 0.2)', mt: 0.5 }}>
                <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#A7F3D0' }}>Payée</Typography>
              </Box>
            </Box>
          </Box>
          <Box sx={{ height: 1, bgcolor: 'rgba(255,255,255,0.2)', my: 2.5 }} />
          <Box sx={{ display: 'flex', gap: 1.5, flexDirection: 'column' }}>
            <Box sx={{ width: '100%', height: 10, borderRadius: 5, bgcolor: 'rgba(255,255,255,0.2)' }} />
            <Box sx={{ width: '85%', height: 10, borderRadius: 5, bgcolor: 'rgba(255,255,255,0.2)' }} />
            <Box sx={{ width: '40%', height: 10, borderRadius: 5, bgcolor: 'rgba(255,255,255,0.2)' }} />
          </Box>
        </Box>

        {/* Floating KPI 1 */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            right: '-5%',
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.4)',
            p: 2.5,
            boxShadow: '0 16px 32px rgba(0,0,0,0.1)',
            transform: 'rotate(4deg)',
            animation: 'float 6s ease-in-out infinite',
            '@keyframes float': {
              '0%': { transform: 'rotate(4deg) translateY(0px)' },
              '50%': { transform: 'rotate(4deg) translateY(-10px)' },
              '100%': { transform: 'rotate(4deg) translateY(0px)' },
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Box sx={{ p: 1, borderRadius: '10px', bgcolor: 'rgba(255, 255, 255, 0.2)' }}>
              <Wallet size={20} color="#fff" />
            </Box>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>CA Mensuel</Typography>
          </Box>
          <Typography sx={{ fontSize: 20, fontWeight: 800 }}>+ 120 400 MAD</Typography>
        </Box>

        {/* Floating KPI 2 */}
        <Box
          sx={{
            position: 'absolute',
            top: -20,
            left: '-5%',
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.4)',
            p: 2,
            boxShadow: '0 16px 32px rgba(0,0,0,0.1)',
            transform: 'rotate(-5deg)',
            animation: 'floatDelay 7s ease-in-out infinite',
            '@keyframes floatDelay': {
              '0%': { transform: 'rotate(-5deg) translateY(0px)' },
              '50%': { transform: 'rotate(-5deg) translateY(12px)' },
              '100%': { transform: 'rotate(-5deg) translateY(0px)' },
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <CheckCircle size={16} color="#A7F3D0" />
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>Validation</Typography>
          </Box>
          <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>Paiement sécurisé</Typography>
        </Box>
      </Box>
    </Box>
  </Box>
);

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setError('');
      const data = await login(values);
      navigate(data.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Grid container sx={{ minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <Grid size={{ xs: 12, md: 6, lg: 5 }} sx={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', px: { xs: 4, sm: 8, md: 10, lg: 12 }, py: 6 }}>
          <Box sx={{ mb: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  background: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.tealDark} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(20, 184, 166, 0.25)',
                }}
              >
                <LayoutGrid size={22} color="#fff" strokeWidth={2.5} />
              </Box>
              <Typography sx={{ fontSize: 24, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em' }}>
                FacturaPro
              </Typography>
            </Box>
            <Typography sx={{ fontSize: 28, fontWeight: 700, color: colors.text, mb: 1, letterSpacing: '-0.02em' }}>
              Bon retour !
            </Typography>
            <Typography sx={{ color: colors.textMuted, fontSize: 15 }}>
              Veuillez vous connecter à votre compte.
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 4, borderRadius: '12px', bgcolor: colors.roseLight, border: `1px solid ${colors.rose}30` }}>
              {error}
            </Alert>
          )}

          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={loginSchema}
            validateOnBlur
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, handleChange, handleBlur, isSubmitting, setValues }) => (
              <>
                <Form>
                  <TextField
                    fullWidth
                    label="Adresse email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.email && !!errors.email}
                    helperText={touched.email && errors.email}
                    sx={{ mb: 3 }}
                    InputProps={{
                      sx: { borderRadius: '12px', bgcolor: '#fff' }
                    }}
                  />
                  <TextField
                    fullWidth
                    label="Mot de passe"
                    name="password"
                    type={showPass ? 'text' : 'password'}
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password && !!errors.password}
                    helperText={touched.password && errors.password}
                    InputProps={{
                      sx: { borderRadius: '12px', bgcolor: '#fff' },
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPass(!showPass)} edge="end" size="small">
                            {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 4 }}
                  />
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                    sx={{
                      py: 1.6,
                      borderRadius: '12px',
                      fontSize: 16,
                      fontWeight: 600,
                      textTransform: 'none',
                      boxShadow: '0 8px 24px rgba(20, 184, 166, 0.25)',
                      '&:hover': {
                        boxShadow: '0 12px 32px rgba(20, 184, 166, 0.35)',
                        transform: 'translateY(-1px)'
                      },
                      transition: 'all 0.2s'
                    }}
                  >
                    {isSubmitting ? 'Connexion en cours...' : 'Se connecter'}
                  </Button>
                </Form>

                <Box sx={{ mt: 6 }}>
                  <Typography sx={{ fontSize: 12, color: colors.textLight, mb: 2, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    Accès rapide (Démo)
                  </Typography>
                  <Grid container spacing={2}>
                    {DEMO_ACCOUNTS.map((acc) => (
                      <Grid size={{ xs: 12, sm: 6 }} key={acc.email}>
                        <Box
                          onClick={() => setValues({ email: acc.email, password: acc.password })}
                          sx={{
                            p: 2,
                            borderRadius: '14px',
                            border: '1px solid #E2E8F0',
                            bgcolor: '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            '&:hover': {
                              borderColor: colors.teal,
                              bgcolor: colors.tealLight,
                              transform: 'translateY(-2px)',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                            },
                          }}
                        >
                          <Typography sx={{ fontSize: 14, fontWeight: 700, color: colors.text, mb: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            {acc.label} <ArrowRight size={14} color={colors.teal} />
                          </Typography>
                          <Typography sx={{ fontSize: 12, color: colors.textMuted }}>
                            {acc.desc}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </>
            )}
          </Formik>
        </Box>
      </Grid>

      <Grid size={{ xs: 12, md: 6, lg: 7 }} sx={{ display: { xs: 'none', md: 'block' } }}>
        <Showcase />
      </Grid>
    </Grid>
  );
};

export default LoginPage;
