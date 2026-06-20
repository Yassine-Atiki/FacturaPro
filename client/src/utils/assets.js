export const getApiOrigin = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return apiUrl.replace(/\/api\/?$/, '');
};

export const resolveAssetUrl = (pathOrUrl) => {
  if (!pathOrUrl?.trim()) return '';
  const value = pathOrUrl.trim();
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('data:')) {
    return value;
  }
  return `${getApiOrigin()}${value.startsWith('/') ? value : `/${value}`}`;
};

export const getCompanyLogoUrl = (parametres) => {
  if (!parametres) return '';
  return resolveAssetUrl(parametres.logo_path || parametres.logo_url);
};

export const getProfilePhotoUrl = (user) => {
  if (!user?.photo_profil) return '';
  return resolveAssetUrl(user.photo_profil);
};
