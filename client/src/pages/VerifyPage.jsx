import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, CircularProgress } from '@mui/material';
import { CheckCircle, XCircle } from 'lucide-react';
import { factureService } from '../services';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import MeshBackground from '../components/layout/MeshBackground';
import { formatCurrency, formatDate } from '../utils/facturation';
import { colors } from '../theme/glassStyles';

const Row = ({ label, children }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      py: 1.25,
      borderBottom: '1px solid rgba(255,255,255,0.45)',
      '&:last-child': { borderBottom: 0 },
    }}
  >
    <Typography sx={{ fontSize: 13, color: colors.textLight }}>{label}</Typography>
    <Box sx={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{children}</Box>
  </Box>
);

const VerifyPage = () => {
  const { numero } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    factureService.verify(numero)
      .then(({ data: d }) => setData(d))
      .catch(() => setError('Facture introuvable ou invalide'))
      .finally(() => setLoading(false));
  }, [numero]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2, position: 'relative' }}>
      <MeshBackground />
      <Card sx={{ maxWidth: 480, width: '100%', textAlign: 'center', position: 'relative', zIndex: 1, background: 'rgba(255,255,255,0.65)', backdropFilter: 'blur(24px)' }}>
        {loading ? (
          <CircularProgress sx={{ color: colors.teal }} />
        ) : error ? (
          <>
            <XCircle size={48} color={colors.rose} style={{ margin: '0 auto 16px' }} />
            <Typography sx={{ fontWeight: 700, fontSize: 20, color: colors.text }}>Vérification échouée</Typography>
            <Typography sx={{ color: colors.textMuted, mt: 1 }}>{error}</Typography>
          </>
        ) : (
          <>
            <CheckCircle size={48} color="#34D399" style={{ margin: '0 auto 16px' }} />
            <Typography sx={{ fontWeight: 700, fontSize: 22, mb: 0.5, color: colors.text }}>Facture authentique</Typography>
            <Typography sx={{ color: colors.teal, fontWeight: 700, mb: 3, fontSize: 16 }}>{data.numero}</Typography>
            <Box sx={{ textAlign: 'left' }}>
              <Row label="Client">{data.client}</Row>
              <Row label="Date">{formatDate(data.date_creation)}</Row>
              <Row label="Montant TTC">{formatCurrency(data.total_ttc, data.devise)}</Row>
              <Row label="Statut"><StatusBadge statut={data.statut} /></Row>
              <Row label="Validée admin">{data.validated ? 'Oui' : 'Non'}</Row>
            </Box>
          </>
        )}
      </Card>
    </Box>
  );
};

export default VerifyPage;
