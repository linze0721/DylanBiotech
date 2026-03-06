import './App.css';
import AppRoutes from './routes/AppRoutes';
import { useEffect } from 'react';
import { useAuthStore } from '@/modules/auth/store/useAuthStore';

const App = () => {
  const initializeAuth = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <div className="App">
      <AppRoutes />
    </div>
  );
};

export default App;
