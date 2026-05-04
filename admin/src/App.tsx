// src/App.tsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { getTheme } from './theme/theme';
import { ThemeContextProvider, useThemeContext } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/auth/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/products/Products';
import AddProduct from './pages/products/AddProduct';
import ViewProduct from './pages/products/ViewProduct';
import LowStock from './pages/products/LowStock';
import BulkImport from './pages/products/BulkImport';
import Categories from './pages/categories/Categories';
import AddCategory from './pages/categories/AddCategory';
import TagCategories from './pages/tag-categories/TagCategories';
import AddTagCategory from './pages/tag-categories/AddTagCategory';
import Users from './pages/users/Users';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Orders from './pages/orders/Orders';
import OrderDetails from './pages/orders/OrderDetails';
import Coupons from './pages/coupons/Coupons';
import AddCoupon from './pages/coupons/AddCoupon';
import Returns from './pages/Returns';
import Reviews from './pages/Reviews';
import HomepageBuilder from './pages/content/HomepageBuilder';
import RolesList from './pages/roles/RolesList';
import AddRole from './pages/roles/AddRole';
import AuditLogs from './pages/audit/AuditLogs';

function AppContent() {
  const { mode } = useThemeContext();
  const theme = React.useMemo(() => getTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="/admin/login" element={<Login />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <Routes>
                  <Route index element={<Dashboard />} />
                  {/* Products Routes */}
                  <Route path="products" element={<Products />} />
                  <Route path="products/new" element={<AddProduct />} />
                  <Route path="products/:id" element={<ViewProduct />} />
                  <Route path="products/:id/edit" element={<AddProduct />} />
                  <Route path="products/low-stock" element={<LowStock />} />
                  <Route path="products/import" element={<BulkImport />} />
                  {/* Categories Routes */}
                  <Route path="categories" element={<Categories />} />
                  <Route path="categories/new" element={<AddCategory />} />
                  {/* Tag Categories Routes */}
                  <Route path="tag-categories" element={<TagCategories />} />
                  <Route path="tag-categories/new" element={<AddTagCategory />} />
                  {/* Coupons Routes */}
                  <Route path="coupons" element={<Coupons />} />
                  <Route path="coupons/new" element={<AddCoupon />} />
                  <Route path="coupons/:id" element={<AddCoupon />} />
                  {/* Orders Routes */}
                  <Route path="orders" element={<Orders />} />
                  <Route path="orders/:id" element={<OrderDetails />} />
                  {/* Other Routes */}
                  <Route path="users" element={<Users />} />
                  <Route path="roles" element={<RolesList />} />
                  <Route path="roles/new" element={<AddRole />} />
                  <Route path="roles/:id" element={<AddRole />} />
                  <Route path="audit-logs" element={<AuditLogs />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="returns" element={<Returns />} />
                  <Route path="reviews" element={<Reviews />} />
                  <Route path="content/homepage" element={<HomepageBuilder />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="profile" element={<Profile />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </ThemeProvider>
  );
}

import { Toaster } from 'react-hot-toast';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeContextProvider>
          <Toaster position="top-right" />
          <AppContent />
        </ThemeContextProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}