import { Box } from '@mui/material';
import { ResponsiveContainer } from 'recharts';

/**
 * Conteneur Recharts — dimensions fixes pour éviter width=0 dans les grilles flex.
 */
const ChartContainer = ({ height = 260, children }) => (
  <Box
    sx={{
      width: '100%',
      height,
      minWidth: 0,
      minHeight: height,
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <ResponsiveContainer width="100%" height="100%">
      {children}
    </ResponsiveContainer>
  </Box>
);

export default ChartContainer;
