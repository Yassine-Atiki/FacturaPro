import { useState } from 'react';
import { Box, Avatar } from '@mui/material';
import { resolveAssetUrl } from '../../utils/assets';
import { colors } from '../../theme/glassStyles';

const CompanyLogo = ({
  url,
  path,
  src,
  name = '',
  size = 80,
  radius = '24px',
  sx = {},
  fallbackSx = {},
}) => {
  const [error, setError] = useState(false);
  const initial = name?.charAt(0)?.toUpperCase() || '?';
  const imageSrc = src || resolveAssetUrl(path || url);

  if (imageSrc && !error) {
    return (
      <Box
        component="img"
        src={imageSrc}
        alt={name || 'Logo entreprise'}
        onError={() => setError(true)}
        sx={{
          width: size,
          height: size,
          objectFit: 'contain',
          borderRadius: radius,
          bgcolor: 'rgba(255,255,255,0.9)',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          p: 0.75,
          ...sx,
        }}
      />
    );
  }

  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(135deg, ${colors.teal} 0%, ${colors.sky} 100%)`,
        fontSize: size * 0.4,
        fontWeight: 700,
        boxShadow: '0 8px 24px rgba(20, 184, 166, 0.35)',
        ...fallbackSx,
      }}
    >
      {initial}
    </Avatar>
  );
};

export default CompanyLogo;
