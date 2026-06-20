import { useState, useEffect } from 'react';
import {
  Box, FormControl, InputLabel, Select, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton,
} from '@mui/material';
import { Archive, Download } from 'lucide-react';
import { useFactures } from '../../hooks/useFactures';
import { useCatalogue } from '../../hooks/useCatalogue';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import { LoadingState, EmptyState } from '../../components/common/States';
import { formatCurrency, formatDate } from '../../utils/facturation';
import { colors } from '../../theme/glassStyles';
import { generateFacturePDF } from '../../utils/pdf';

const ArchivesPage = () => {
  const currentYear = new Date().getFullYear();
  const [annee, setAnnee] = useState(String(currentYear));
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
  const { factures, loading } = useFactures({ annee });
  const { parametres } = useCatalogue();

  if (loading) return <LoadingState />;

  return (
    <Box>
      <Card sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Année</InputLabel>
          <Select value={annee} label="Année" onChange={(e) => setAnnee(e.target.value)}>
            {years.map((y) => <MenuItem key={y} value={String(y)}>{y}</MenuItem>)}
          </Select>
        </FormControl>
        <Box sx={{ color: colors.textLight, fontSize: 13 }}>Archives par année — lecture seule</Box>
      </Card>

      <Card sx={{ p: 0 }}>
        {factures.length === 0 ? (
          <EmptyState icon={Archive} title="Aucune archive" description={`Aucune facture pour ${annee}.`} />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>N° Facture</TableCell>
                  <TableCell>Client</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Total TTC</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">PDF</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {factures.map((f) => (
                  <TableRow key={f._id}>
                    <TableCell sx={{ fontWeight: 600, color: colors.teal }}>{f.numero}</TableCell>
                    <TableCell>{f.client_id?.nom}</TableCell>
                    <TableCell>{formatDate(f.date_creation)}</TableCell>
                    <TableCell>{formatCurrency(f.total_ttc, f.devise)}</TableCell>
                    <TableCell><StatusBadge statut={f.statut} /></TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => generateFacturePDF(f, parametres)}><Download size={16} /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
};

export default ArchivesPage;
