import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconButton, Avatar } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { getProfilePhotoUrl } from '../../utils/assets';
import { colors } from '../../theme/glassStyles';

const ProfileButton = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [photoError, setPhotoError] = useState(false);

  const photoUrl = getProfilePhotoUrl(user);
  const showPhoto = photoUrl?.trim() && !photoError;

  return (
    <IconButton
      onClick={() => navigate('/profil')}
      sx={{
        p: 0.25,
        ml: 0.5,
        '&:hover': { opacity: 0.85 },
      }}
      title="Mon profil"
    >
      <Avatar
        src={showPhoto ? photoUrl : undefined}
        slotProps={{ img: { onError: () => setPhotoError(true) } }}
        sx={{
          width: 32,
          height: 32,
          background: showPhoto ? '#fff' : `linear-gradient(135deg, ${colors.teal} 0%, ${colors.sky} 100%)`,
          fontSize: 12,
          fontWeight: 700,
          objectFit: 'cover',
          '& img': { objectFit: 'cover' },
        }}
      >
        {!showPhoto && user?.nom?.charAt(0)?.toUpperCase()}
      </Avatar>
    </IconButton>
  );
};

export default ProfileButton;
