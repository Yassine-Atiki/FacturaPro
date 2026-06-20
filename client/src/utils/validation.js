import * as Yup from 'yup';

// Regex permissif : accepte les domaines courts (.ma, .fr, etc.)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const emailSchema = Yup.string()
  .transform((v) => (typeof v === 'string' ? v.trim() : v))
  .matches(EMAIL_REGEX, 'Email invalide')
  .required('Email requis');

export const loginSchema = Yup.object({
  email: emailSchema,
  password: Yup.string()
    .transform((v) => (typeof v === 'string' ? v.trim() : v))
    .required('Mot de passe requis'),
});

export const clientSchema = Yup.object({
  nom: Yup.string().trim().required('Nom requis'),
  email: emailSchema,
  tel: Yup.string(),
  adresse: Yup.string(),
});
