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
import { HelmetProvider } from 'react-helmet-async';

// ✅ Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // Optional: retry failed queries once
      refetchOnWindowFocus: false, // Disabling refetch on window focus reduces API calls
      staleTime: 1000 * 60 * 5, // Data is considered fresh for 5 minutes
      gcTime: 1000 * 60 * 30, // Keep inactive cache for 30 minutes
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
          <Router>
            <App />
          </Router>
        </HelmetProvider>
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} /> {/* ✅ Devtools (optional, but super helpful) */}
    </QueryClientProvider>
  </React.StrictMode>
);