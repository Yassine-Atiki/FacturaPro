import Grid from '@mui/material/Grid';
import { Box, Typography } from '@mui/material';
import { FileText, Clock, CheckCircle, Wallet } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import KpiCard from '../../components/common/KpiCard';
import Card from '../../components/common/Card';
import ChartContainer from '../../components/common/ChartContainer';
import { LoadingState } from '../../components/common/States';
import { useDashboardStats } from '../../hooks/useFactures';
import { formatCurrency } from '../../utils/facturation';
import { colors, chartColors } from '../../theme/glassStyles';

const PIE_COLORS = [chartColors.primary, chartColors.orange, colors.rose];

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.8)',
  background: 'rgba(255,255,255,0.95)',
  fontSize: 13,
};

const ChartTitle = ({ children }) => (
  <Typography sx={{ fontWeight: 700, fontSize: 15, color: colors.text, mb: 2 }}>{children}</Typography>
);

const UserDashboard = () => {
  const { stats, loading } = useDashboardStats();
  if (loading) return <LoadingState />;
  const { kpis, evolution, statuts } = stats;

  const pieData = statuts?.filter((s) => s.value > 0) || [];

  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard icon={FileText} label="Mes factures" value={kpis.total} color={colors.teal} bgColor={colors.tealLight} trend={12} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard icon={Clock} label="En attente" value={kpis.enAttente} color={colors.orange} bgColor={colors.orangeLight} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard icon={CheckCircle} label="Payées" value={kpis.payees} color="#34D399" bgColor="rgba(52,211,153,0.12)" trend={8} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <KpiCard icon={Wallet} label="Total encaissé" value={formatCurrency(kpis.totalEncaisse)} color={colors.sky} bgColor={colors.skyLight} />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <ChartTitle>Évolution mensuelle</ChartTitle>
            <ChartContainer height={280}>
              <BarChart data={evolution} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="mois" tick={{ fill: colors.textLight, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: colors.textLight, fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
                <Bar dataKey="count" name="Factures" fill={chartColors.primary} radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ChartContainer>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card>
            <ChartTitle>Répartition par statut</ChartTitle>
            <ChartContainer height={280}>
              <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <Pie
                  data={pieData.length ? pieData : [{ name: 'Aucune', value: 1 }]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="52%"
                  outerRadius="72%"
                  paddingAngle={pieData.length > 1 ? 4 : 0}
                  strokeWidth={0}
                >
                  {(pieData.length ? pieData : statuts || []).map((s, i) => (
                    <Cell key={s.name || i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 12, color: colors.textMuted, paddingTop: 8 }}
                />
              </PieChart>
            </ChartContainer>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default UserDashboard;

