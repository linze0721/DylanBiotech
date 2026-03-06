import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import Navigation from '@/modules/core/components/layout/Navigation';

// Lazy load pages
const Home = lazy(() => import('@/modules/products/pages/Home'));
const Login = lazy(() => import('@/modules/auth/pages/Login'));
const Register = lazy(() => import('@/modules/auth/pages/Register'));
const MobileAuth = lazy(() => import('@/modules/auth/pages/MobileAuth'));
const ProfilePage = lazy(() => import('@/modules/auth/pages/ProfilePage'));
const Products = lazy(() => import('@/modules/products/pages/Products'));
const ProductDetail = lazy(() => import('@/modules/products/pages/ProductDetail'));
const Cart = lazy(() => import('@/modules/checkout/pages/Cart'));
const Wishlist = lazy(() => import('@/modules/wishlist/pages/Wishlist'));
const Checkout = lazy(() => import('@/modules/checkout/pages/Checkout'));
const OrderConfirmation = lazy(() => import('@/modules/checkout/pages/OrderConfirmation'));
const PrivacyPolicy = lazy(() => import('@/modules/core/pages/legal/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('@/modules/core/pages/legal/TermsAndConditions'));
const ReturnPolicy = lazy(() => import('@/modules/core/pages/legal/ReturnPolicy'));
const ShippingPolicy = lazy(() => import('@/modules/core/pages/legal/ShippingPolicy'));

// Loading component
const PageLoader = () => (
  <div className="flex justify-center items-center min-h-[60vh]">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
  </div>
);

// Protected Route component
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <div>
      <Navigation />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/signup-mobile" element={<MobileAuth />} />

          {/* Product Routes */}
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/search" element={<Products />} />

          {/* Cart & Wishlist Routes */}
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />

          {/* Checkout Routes - Protected */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation/:orderId"
            element={
              <ProtectedRoute>
                <OrderConfirmation />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Add more routes here as needed */}
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsAndConditions />} />
          <Route path="/return-policy" element={<ReturnPolicy />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
};

export default AppRoutes; 