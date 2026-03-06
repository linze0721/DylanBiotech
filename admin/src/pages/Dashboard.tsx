// src/pages/Dashboard.tsx
import { useEffect, useState } from 'react';
import {
  FiUsers,
  FiShoppingBag,
  FiGrid,
  FiTrendingUp,
  FiPackage,
  FiTag,
  FiUserCheck,
  FiUserX,
  FiAlertCircle,
  FiStar,
  FiActivity,
} from 'react-icons/fi';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { getDashboardStats, getFinancialStats, type DashboardStats } from '../services/adminApi';
import AdminPageHeader from '../components/common/AdminPageHeader';
import { QuickActionsWidget, InventoryValueWidget } from '../components/dashboard/DashboardWidgets';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  change?: {
    value: number;
    label: string;
    isPositive: boolean;
  };
  color: 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'primary';
}

function StatCard({ title, value, icon, change, color }: StatCardProps) {


  const bgClasses = {
    blue: 'bg-[var(--color-blue-bg)] border-[var(--color-blue-border)]',
    green: 'bg-[var(--color-green-bg)] border-[var(--color-green-border)]',
    purple: 'bg-[var(--color-purple-bg)] border-[var(--color-purple-border)]',
    orange: 'bg-[var(--color-orange-bg)] border-[var(--color-orange-border)]',
    red: 'bg-[var(--color-red-bg)] border-[var(--color-red-border)]',
    primary: 'bg-surface border-border-subtle',
  };

  const iconBgClasses = {
    blue: 'stat-icon-blue',
    green: 'stat-icon-green',
    purple: 'stat-icon-purple',
    orange: 'stat-icon-orange',
    red: 'stat-icon-red',
    primary: 'stat-icon-primary',
  };



  return (
    <div className={`rounded-xl border p-6 ${bgClasses[color]}`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-text-secondary mb-1">{title}</p>
          <p className="text-3xl font-bold text-text-primary">{value.toLocaleString()}</p>
          {change && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={`text-xs font-medium ${change.isPositive ? 'text-green-600' : 'text-red-600'
                  }`}
              >
                {change.isPositive ? '+' : ''}
                {change.value}%
              </span>
              <span className="text-xs text-text-secondary">{change.label}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${iconBgClasses[color]} text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [financialStats, setFinancialStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching dashboard stats...');
        const [dashboardData, financialData] = await Promise.all([
          getDashboardStats(),
          getFinancialStats('monthly')
        ]);
        console.log('Dashboard stats received:', dashboardData);
        setStats(dashboardData);
        setFinancialStats(financialData);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load dashboard statistics';
        setError(errorMessage);
        console.error('Dashboard stats error:', err);
        // Set mock data for development if API fails
        if (import.meta.env.DEV) {
          console.warn('Using mock data due to API error');
          setStats({
            users: {
              total: 0,
              totalAdmins: 0,
              totalRegularUsers: 0,
              deletedUsers: 0,
              newUsersThisMonth: 0,
              newUsersThisWeek: 0,
              usersWithPhone: 0,
              usersWithoutPhone: 0,
            },
            products: {
              total: 0,
              active: 0,
              inactive: 0,
              featured: 0,
              lowStock: 0,
            },
            categories: {
              total: 0,
              active: 0,
              mainCategories: 0,
              subCategories: 0,
            },
            recentActivity: {
              usersCreatedLast7Days: 0,
              usersCreatedLast30Days: 0,
            },
            inventory: {
              totalProducts: 0,
              totalStock: 0,
              stockValueAtCost: 0,
              stockValueAtSelling: 0
            }
          });
        }
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Show error but still render dashboard with empty/mock data
  if (error && !stats) {
    return (
      <div className="space-y-6">
        <div className="rounded-lg bg-red-50 border border-red-200 p-6">
          <div className="flex items-center gap-3">
            <FiAlertCircle className="text-red-600 text-xl" />
            <div>
              <h3 className="text-red-900 font-semibold">Error loading dashboard</h3>
              <p className="text-red-700 text-sm mt-1">{error}</p>
              <p className="text-red-600 text-xs mt-2">Please check your API connection and try again.</p>
            </div>
          </div>
        </div>
        <div className="text-center py-12">
          <p className="text-slate-600">Unable to load dashboard data. Please check the console for details.</p>
        </div>
      </div>
    );
  }

  // If no stats, show empty state
  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Dashboard"
        description="Welcome back! Here's what's happening with your store."
      />
      {error && (
        <div className="mt-3 rounded-lg bg-yellow-50 border border-yellow-200 p-3">
          <div className="flex items-center gap-2">
            <FiAlertCircle className="text-yellow-600" />
            <p className="text-yellow-800 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.users.total}
          icon={<FiUsers className="text-2xl" />}
          color="blue"
          change={{
            value: stats.users.newUsersThisWeek > 0
              ? Math.round((stats.users.newUsersThisWeek / stats.users.total) * 100)
              : 0,
            label: 'this week',
            isPositive: true,
          }}
        />
        <StatCard
          title="Total Products"
          value={stats.products.total}
          icon={<FiShoppingBag className="text-2xl" />}
          color="green"
        />
        <StatCard
          title="Active Products"
          value={stats.products.active}
          icon={<FiPackage className="text-2xl" />}
          color="purple"
        />
        <StatCard
          title="Categories"
          value={stats.categories.total}
          icon={<FiGrid className="text-2xl" />}
          color="orange"
        />
      </div>

      {/* Revenue Trend */}
      {
        financialStats?.marginAnalysis && (
          <div className="bg-surface rounded-xl border border-border-subtle p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
              <FiTrendingUp className="text-primary" />
              Revenue Trend (Last 12 Months)
            </h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={financialStats.marginAnalysis}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="_id" />
                  <YAxis tickFormatter={(value) => `₹${value / 1000}k`} />
                  <Tooltip formatter={(value: any) => [`₹${(value || 0).toLocaleString()}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#8884d8" fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )
      }

      {/* Secondary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Low Stock Products"
          value={stats.products.lowStock}
          icon={<FiAlertCircle className="text-2xl" />}
          color="red"
        />
        <StatCard
          title="Featured Products"
          value={stats.products.featured}
          icon={<FiStar className="text-2xl" />}
          color="primary"
        />
        <StatCard
          title="New Users This Month"
          value={stats.users.newUsersThisMonth}
          icon={<FiTrendingUp className="text-2xl" />}
          color="green"
        />
      </div>

      {/* Detailed Stats Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users Breakdown */}
        <div className="bg-surface rounded-xl border border-border-subtle p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
            <FiUsers className="text-primary" />
            Users Overview
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-border-subtle">
              <span className="text-text-secondary">Regular Users</span>
              <span className="font-semibold text-text-primary">{stats.users.totalRegularUsers}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border-subtle">
              <span className="text-text-secondary">Administrators</span>
              <span className="font-semibold text-text-primary">{stats.users.totalAdmins}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border-subtle">
              <span className="text-text-secondary flex items-center gap-2">
                <FiUserCheck className="text-green-600" />
                With Phone
              </span>
              <span className="font-semibold text-text-primary">{stats.users.usersWithPhone}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-text-secondary flex items-center gap-2">
                <FiUserX className="text-slate-400" />
                Without Phone
              </span>
              <span className="font-semibold text-text-primary">{stats.users.usersWithoutPhone}</span>
            </div>
          </div>
        </div>

        {/* Products & Categories Breakdown */}
        <div className="bg-surface rounded-xl border border-border-subtle p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
            <FiActivity className="text-primary" />
            Products & Categories
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2 border-b border-border-subtle">
              <span className="text-text-secondary">Active Products</span>
              <span className="font-semibold text-text-primary">{stats.products.active}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border-subtle">
              <span className="text-text-secondary">Inactive Products</span>
              <span className="font-semibold text-text-primary">{stats.products.inactive}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border-subtle">
              <span className="text-text-secondary flex items-center gap-2">
                <FiTag className="text-primary" />
                Main Categories
              </span>
              <span className="font-semibold text-text-primary">{stats.categories.mainCategories}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-text-secondary flex items-center gap-2">
                <FiTag className="text-purple-600" />
                Sub Categories
              </span>
              <span className="font-semibold text-text-primary">{stats.categories.subCategories}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-surface rounded-xl border border-border-subtle p-6">
        <h2 className="text-xl font-semibold text-text-primary mb-4 flex items-center gap-2">
          <FiActivity className="text-primary" />
          Recent Activity
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-background rounded-lg p-4">
            <p className="text-sm text-text-secondary mb-1">New Users (Last 7 Days)</p>
            <p className="text-2xl font-bold text-text-primary">{stats.recentActivity.usersCreatedLast7Days}</p>
          </div>
          <div className="bg-background rounded-lg p-4">
            <p className="text-sm text-text-secondary mb-1">New Users (Last 30 Days)</p>
            <p className="text-2xl font-bold text-text-primary">{stats.recentActivity.usersCreatedLast30Days}</p>
          </div>
        </div>
      </div>

      {/* Action Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <QuickActionsWidget />
        <InventoryValueWidget stats={stats.inventory} />
      </div>
    </div >
  );
}
