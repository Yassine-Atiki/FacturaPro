import { useState, useRef } from 'react';
import Grid from '@mui/material/Grid';
import { Box, Button, Typography, Snackbar, Alert, Chip, CircularProgress } from '@mui/material';
import { User, Mail, Lock, Shield, Save, Upload, Trash2, Camera } from 'lucide-react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '../../context/AuthContext';
import { useCatalogue } from '../../hooks/useCatalogue';
import Card from '../../components/common/Card';
import CompanyLogo from '../../components/common/CompanyLogo';
import { getCompanyLogoUrl, getProfilePhotoUrl } from '../../utils/assets';
import { FormSection, FormTextField } from '../../components/common/FormField';
import { formatDate } from '../../utils/facturation';
import { colors } from '../../theme/glassStyles';
import { authService } from '../../services';

const schema = Yup.object({
  nom: Yup.string().trim().required('Nom requis'),
  email: Yup.string().email('Email invalide').required('Email requis'),
  currentPassword: Yup.string().when('newPassword', {
    is: (val) => Boolean(val),
    then: (s) => s.required('Mot de passe actuel requis'),
  }),
  newPassword: Yup.string().min(6, 'Minimum 6 caractères'),
  confirmPassword: Yup.string().when('newPassword', {
    is: (val) => Boolean(val),
    then: (s) => s.required('Confirmation requise').oneOf([Yup.ref('newPassword')], 'Les mots de passe ne correspondent pas'),
  }),
});

const ProfilePage = () => {
  const { user, updateProfile, isAdmin, refreshUser } = useAuth();
  const { parametres } = useCatalogue();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);

  const companyLogo = getCompanyLogoUrl(parametres);
  const profilePhoto = getProfilePhotoUrl(user);

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    setSaving(true);
    setError('');
    try {
      const payload = { nom: values.nom, email: values.email };
      if (values.newPassword) {
        payload.currentPassword = values.currentPassword;
        payload.newPassword = values.newPassword;
      }
      await updateProfile(payload);
      setSaved(true);
      resetForm({
        values: {
          nom: values.nom,
          email: values.email,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Veuillez sélectionner une image (PNG, JPG, WebP, GIF ou SVG).');
      e.target.value = '';
      return;
    }
    setPhotoUploading(true);
    setPhotoError('');
    try {
      await authService.uploadProfilePhoto(file);
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Échec du téléversement de la photo');
    } finally {
      setPhotoUploading(false);
      e.target.value = '';
    }
  };

  const handlePhotoRemove = async () => {
    setPhotoUploading(true);
    setPhotoError('');
    try {
      await authService.deleteProfilePhoto();
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setPhotoError(err.response?.data?.message || 'Impossible de supprimer la photo');
    } finally {
      setPhotoUploading(false);
    }
  };

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Formik
            initialValues={{
              nom: user?.nom || '',
              email: user?.email || '',
              currentPassword: '',
              newPassword: '',
              confirmPassword: '',
            }}
            validationSchema={schema}
            onSubmit={handleSubmit}
            enableReinitialize
          >
            {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
              <Form>
                <Card sx={{ mb: 3 }}>
                  <FormSection title="Informations personnelles">
                    <FormTextField
                      icon={User}
                      label="Nom complet"
                      name="nom"
                      value={values.nom}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.nom && !!errors.nom}
                      helperText={touched.nom && errors.nom}
                    />
                    <FormTextField
                      icon={Mail}
                      label="Adresse email"
                      name="email"
                      type="email"
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.email && !!errors.email}
                      helperText={touched.email && errors.email}
                    />
                  </FormSection>
                </Card>

                <Card sx={{ mb: 3 }}>
                  <FormSection title="Sécurité">
                    <Typography sx={{ fontSize: 13, color: colors.textMuted, mb: 0.5, mt: -0.5 }}>
                      Laissez vide si vous ne souhaitez pas changer votre mot de passe.
                    </Typography>
                    <FormTextField
                      icon={Lock}
                      label="Mot de passe actuel"
                      name="currentPassword"
                      type="password"
                      value={values.currentPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.currentPassword && !!errors.currentPassword}
                      helperText={touched.currentPassword && errors.currentPassword}
                    />
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                      <FormTextField
                        icon={Shield}
                        label="Nouveau mot de passe"
                        name="newPassword"
                        type="password"
                        value={values.newPassword}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.newPassword && !!errors.newPassword}
                        helperText={touched.newPassword && errors.newPassword}
                      />
                      <FormTextField
                        icon={Shield}
                        label="Confirmer le mot de passe"
                        name="confirmPassword"
                        type="password"
                        value={values.confirmPassword}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.confirmPassword && !!errors.confirmPassword}
                        helperText={touched.confirmPassword && errors.confirmPassword}
                      />
                    </Box>
                  </FormSection>
                </Card>

                {error && (
                  <Alert severity="error" sx={{ mb: 2, borderRadius: '12px' }}>{error}</Alert>
                )}

                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<Save size={17} />}
                    disabled={saving || isSubmitting}
                    sx={{ px: 3, py: 1.1, borderRadius: '12px' }}
                  >
                    {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                  </Button>
                </Box>
              </Form>
            )}
          </Formik>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ textAlign: 'center', py: 4 }}>
            <Box sx={{ mx: 'auto', mb: 2, display: 'flex', justifyContent: 'center', position: 'relative' }}>
              {profilePhoto ? (
                <Box sx={{ position: 'relative' }}>
                  <Box
                    component="img"
                    src={profilePhoto}
                    alt="Photo de profil"
                    sx={{
                      width: 88,
                      height: 88,
                      objectFit: 'cover',
                      borderRadius: '50%',
                      border: '3px solid rgba(255,255,255,0.9)',
                      boxShadow: '0 8px 24px rgba(20, 184, 166, 0.35)',
                    }}
                  />
                  {photoUploading && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'rgba(0,0,0,0.5)',
                        borderRadius: '50%',
                      }}
                    >
                      <CircularProgress size={24} sx={{ color: '#fff' }} />
                    </Box>
                  )}
                </Box>
              ) : (
                <CompanyLogo name={user?.nom} size={88} />
              )}
            </Box>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              hidden
              onChange={handlePhotoSelect}
            />

            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mb: 2, flexWrap: 'wrap' }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={photoUploading ? <CircularProgress size={14} color="inherit" /> : <Camera size={16} />}
                onClick={() => photoInputRef.current?.click()}
                disabled={photoUploading}
                sx={{ borderRadius: '10px' }}
              >
                {profilePhoto ? 'Changer' : 'Ajouter'}
              </Button>
              {profilePhoto && (
                <Button
                  variant="text"
                  size="small"
                  color="error"
                  startIcon={<Trash2 size={16} />}
                  onClick={handlePhotoRemove}
                  disabled={photoUploading}
                >
                  Supprimer
                </Button>
              )}
            </Box>

            {photoError && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: '10px', textAlign: 'left' }}>{photoError}</Alert>
            )}

            <Typography sx={{ fontWeight: 700, fontSize: 18, color: colors.text, letterSpacing: '-0.02em' }}>
              {user?.nom}
            </Typography>
            <Typography sx={{ fontSize: 13, color: colors.textMuted, mt: 0.5 }}>
              {user?.email}
            </Typography>
            {isAdmin && companyLogo && parametres?.nom_entreprise && (
              <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(148, 163, 184, 0.15)' }}>
                <Typography sx={{ fontSize: 11, fontWeight: 600, color: colors.textLight, textTransform: 'uppercase', letterSpacing: '0.05em', mb: 1 }}>
                  Entreprise
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                  <CompanyLogo
                    src={companyLogo}
                    name={parametres.nom_entreprise}
                    size={32}
                    radius="8px"
                  />
                  <Typography sx={{ fontSize: 13, color: colors.text, fontWeight: 600 }}>
                    {parametres.nom_entreprise}
                  </Typography>
                </Box>
              </Box>
            )}
            <Chip
              label={user?.role === 'admin' ? 'Administrateur' : 'Utilisateur'}
              size="small"
              sx={{
                mt: 2,
                fontWeight: 600,
                bgcolor: user?.role === 'admin' ? colors.violetLight : colors.tealLight,
                color: user?.role === 'admin' ? colors.violet : colors.teal,
              }}
            />
            {user?.createdAt && (
              <Typography sx={{ fontSize: 12, color: colors.textLight, mt: 2 }}>
                Membre depuis le {formatDate(user.createdAt)}
              </Typography>
            )}
          </Card>
        </Grid>
      </Grid>

      <Snackbar open={saved} autoHideDuration={4000} onClose={() => setSaved(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" onClose={() => setSaved(false)} sx={{ borderRadius: '12px', fontWeight: 600 }}>
          Profil mis à jour avec succès
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProfilePage;
