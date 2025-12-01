// src/main.tsx (or index.tsx)
import './lib/firebaseClient';
import './index.css'; // ✅ Import global styles
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'; // Optional but recommended
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { HelmetProvider } from 'react-helmet-async';

// ✅ Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // Optional: retry failed queries once
      refetchOnWindowFocus: false, // Optional: disable refetch on window focus
    },
    mutations: {
      retry: 0, // Don't retry mutations (like login) by default
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}> {/* ✅ Wrap with QueryClientProvider */}
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <HelmetProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <Router>
                  <App />
                </Router>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </HelmetProvider>
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} /> {/* ✅ Devtools (optional, but super helpful) */}
    </QueryClientProvider>
  </React.StrictMode>
);