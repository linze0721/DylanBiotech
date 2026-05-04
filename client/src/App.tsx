import './App.css';
import AppRoutes from './routes/AppRoutes';
import { useEffect } from 'react';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';
import GlobalErrorBoundary from '@/modules/core/components/GlobalErrorBoundary';
import { Toaster } from 'react-hot-toast';

const App = () => {
  const initializeAuth = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <GlobalErrorBoundary>
      <div className="App">
        <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
      </div>
    </GlobalErrorBoundary>
  );
};

export default App;
