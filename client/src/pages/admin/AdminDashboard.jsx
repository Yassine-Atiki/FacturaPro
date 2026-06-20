import Grid from '@mui/material/Grid';
import { Box, Typography } from '@mui/material';
import { FileText, Clock, CheckCircle, Wallet, XCircle, TrendingUp } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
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

const truncate = (value, max = 14) => {
  const str = String(value);
  return str.length > max ? `${str.slice(0, max)}…` : str;
};

const AdminDashboard = () => {
  const { stats, loading } = useDashboardStats();
  if (loading) return <LoadingState />;
  const { kpis, evolution, statuts, topClients, caParCategorie } = stats;

  const pieData = statuts.filter((s) => s.value > 0);
  const showAreaDots = evolution.length <= 2;

  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <Grid container spacing={2.5} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}><KpiCard icon={FileText} label="Total factures" value={kpis.total} color={colors.teal} bgColor={colors.tealLight} trend={15} /></Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}><KpiCard icon={Wallet} label="Total encaissé" value={formatCurrency(kpis.totalEncaisse)} color="#34D399" bgColor="rgba(52,211,153,0.12)" /></Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}><KpiCard icon={Clock} label="En attente" value={kpis.enAttente} color={colors.orange} bgColor={colors.orangeLight} /></Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}><KpiCard icon={XCircle} label="Rejetées" value={kpis.rejetees} color={colors.rose} bgColor={colors.roseLight} /></Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}><KpiCard icon={TrendingUp} label="Montant moyen" value={formatCurrency(kpis.montantMoyen || 0)} color={colors.sky} bgColor={colors.skyLight} /></Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}><KpiCard icon={CheckCircle} label="Payées" value={kpis.payees} color="#34D399" bgColor="rgba(52,211,153,0.12)" trend={10} /></Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <ChartTitle>Évolution du chiffre d'affaires</ChartTitle>
            <ChartContainer height={280}>
              <AreaChart data={evolution} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradCa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartColors.primary} stopOpacity={0.25} />
                    <stop offset="100%" stopColor={chartColors.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="mois" tick={{ fill: colors.textLight, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: colors.textLight, fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [formatCurrency(v), 'CA']} />
                <Area
                  type="monotone"
                  dataKey="ca"
                  stroke={chartColors.primary}
                  strokeWidth={2.5}
                  fill="url(#gradCa)"
                  dot={showAreaDots ? { r: 4, fill: chartColors.primary, stroke: '#fff', strokeWidth: 2 } : false}
                  activeDot={{ r: 5, fill: chartColors.primary, stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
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
                  {(pieData.length ? pieData : statuts).map((s, i) => (
                    <Cell key={s.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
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

        <Grid size={{ xs: 12, lg: 6 }}>
          <Card>
            <ChartTitle>Top clients</ChartTitle>
            <ChartContainer height={260}>
              <BarChart
                data={topClients}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: colors.textLight, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="nom"
                  width={100}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => truncate(v, 12)}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [formatCurrency(v), 'Montant']} />
                <Bar dataKey="montant" fill={chartColors.secondary} radius={[0, 6, 6, 0]} barSize={16} />
              </BarChart>
            </ChartContainer>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <Card>
            <ChartTitle>CA par catégorie</ChartTitle>
            <ChartContainer height={260}>
              <BarChart data={caParCategorie} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis
                  dataKey="nom"
                  tick={{ fill: colors.textLight, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  tickFormatter={(v) => truncate(v, 10)}
                />
                <YAxis tick={{ fill: colors.textLight, fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [formatCurrency(v), 'CA']} />
                <Bar dataKey="montant" fill={chartColors.primary} radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ChartContainer>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboard;
