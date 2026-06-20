import { Box } from '@mui/material';

const MeshBackground = () => (
  <Box
    aria-hidden
    sx={{
      position: 'fixed',
      inset: 0,
      zIndex: 0,
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #f0f9ff 0%, #fdf4ff 40%, #fff7ed 100%)',
      '&::before': {
        content: '""',
        position: 'absolute',
        width: '55vw',
        height: '55vw',
        maxWidth: 700,
        maxHeight: 700,
        top: '-15%',
        left: '-8%',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(45, 212, 191, 0.45) 0%, transparent 68%)',
        filter: 'blur(50px)',
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        width: '50vw',
        height: '50vw',
        maxWidth: 650,
        maxHeight: 650,
        bottom: '-12%',
        right: '-5%',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(251, 146, 60, 0.35) 0%, transparent 68%)',
        filter: 'blur(55px)',
      },
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        width: '40vw',
        height: '40vw',
        maxWidth: 500,
        top: '35%',
        right: '20%',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(236, 72, 153, 0.22) 0%, transparent 68%)',
        filter: 'blur(60px)',
      }}
    />
    <Box
      sx={{
        position: 'absolute',
        width: '35vw',
        height: '35vw',
        maxWidth: 450,
        bottom: '20%',
        left: '25%',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.18) 0%, transparent 68%)',
        filter: 'blur(55px)',
      }}
    />
  </Box>
);

export default MeshBackground;
