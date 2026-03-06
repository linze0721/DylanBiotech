import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Button,
  Stack,
  Paper
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  Cell
} from 'recharts';
import AdminPageHeader from '../components/common/AdminPageHeader';
import { getFinancialStats, getInventoryStats } from '../services/adminApi';
import { AttachMoney, TrendingUp, MoneyOff, AccountBalance } from '@mui/icons-material';

export default function Analytics() {
  const [tab, setTab] = useState<'financial' | 'inventory'>('financial');
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [stats, setStats] = useState<any>(null);
  const [inventoryStats, setInventoryStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, [period, tab]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      if (tab === 'financial') {
        const data = await getFinancialStats(period);
        setStats(data);
      } else {
        const data = await getInventoryStats();
        setInventoryStats(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const renderFinancials = () => {
    const marginData = stats?.marginAnalysis || [];
    const taxData = stats?.taxAnalysis || [];
    const totalRevenue = marginData.reduce((acc: any, curr: any) => acc + curr.revenue, 0);
    const totalCost = marginData.reduce((acc: any, curr: any) => acc + curr.cost, 0);
    const totalProfit = marginData.reduce((acc: any, curr: any) => acc + curr.profit, 0);
    const totalTax = taxData.reduce((acc: any, curr: any) => acc + curr.totalTax, 0);

    return (
      <Box>
        <Box sx={{ mb: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Period</InputLabel>
            <Select
              value={period}
              label="Period"
              onChange={(e) => setPeriod(e.target.value as any)}
            >
              <MenuItem value="daily">Daily</MenuItem>
              <MenuItem value="weekly">Weekly</MenuItem>
              <MenuItem value="monthly">Monthly</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                  <AttachMoney color="primary" />
                  <Typography color="text.secondary">Total Revenue</Typography>
                </Stack>
                <Typography variant="h4">₹{totalRevenue.toLocaleString()}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                  <MoneyOff color="error" />
                  <Typography color="text.secondary">Total Cost</Typography>
                </Stack>
                <Typography variant="h4">₹{totalCost.toLocaleString()}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                  <TrendingUp color="success" />
                  <Typography color="text.secondary">Total Profit</Typography>
                </Stack>
                <Typography variant="h4" color={totalProfit >= 0 ? 'success.main' : 'error.main'}>
                  ₹{totalProfit.toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                  <AccountBalance color="warning" />
                  <Typography color="text.secondary">Total Tax</Typography>
                </Stack>
                <Typography variant="h4">₹{totalTax.toLocaleString()}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts */}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Paper sx={{ p: 3, height: 400 }}>
              <Typography variant="h6" gutterBottom>Revenue vs Cost vs Profit</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={marginData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
                  <Bar dataKey="cost" fill="#ff8042" name="Cost" />
                  <Bar dataKey="profit" fill="#82ca9d" name="Profit" />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Paper sx={{ p: 3, height: 400 }}>
              <Typography variant="h6" gutterBottom>Profit Margin Trend</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={marginData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="profit" stroke="#82ca9d" strokeWidth={2} name="Profit" />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <Paper sx={{ p: 3, height: 400 }}>
              <Typography variant="h6" gutterBottom>Tax Collection</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={taxData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="totalTax" stroke="#ffc658" fill="#ffc658" name="Tax Collected" />
                </AreaChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  };

  const renderInventory = () => {
    const categoryData = inventoryStats?.categoryDistribution || [];
    const stockStatusData = inventoryStats?.stockStatus || [];

    return (
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>Products by Category</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="_id" type="category" width={100} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="Product Count" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>Inventory Value by Category</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(value: any) => `₹${(value || 0) / 1000}k`} />
                <YAxis dataKey="_id" type="category" width={100} />
                <Tooltip formatter={(value: any) => `₹${(value || 0).toLocaleString()}`} cursor={{ fill: 'transparent' }} />
                <Legend />
                <Bar dataKey="value" fill="#82ca9d" name="Inventory Value" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3, height: 400 }}>
            <Typography variant="h6" gutterBottom>Stock Status Overview</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stockStatusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" name="Count">
                  {
                    stockStatusData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    );
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <AdminPageHeader
          title="Analytics"
          description="Comprehensive business insights"
        />
        <Box>
          <Button
            variant={tab === 'financial' ? 'contained' : 'outlined'}
            onClick={() => setTab('financial')}
            sx={{ mr: 1 }}
          >
            Financials
          </Button>
          <Button
            variant={tab === 'inventory' ? 'contained' : 'outlined'}
            onClick={() => setTab('inventory')}
          >
            Inventory
          </Button>
        </Box>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {error && !loading && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && (
        tab === 'financial' ? renderFinancials() : renderInventory()
      )}
    </Box>
  );
}
