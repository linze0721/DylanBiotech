/// <reference types="vitest" />
import { splitVendorChunkPlugin } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import viteCompression from 'vite-plugin-compression'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    splitVendorChunkPlugin(),
    viteCompression({ algorithm: 'brotliCompress' }),
    viteCompression({ algorithm: 'gzip' }),
    visualizer({ open: false, filename: 'dist/stats.html', gzipSize: true, brotliSize: true }) as any // Type assertion needed sometimes for visualizer
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled', 'framer-motion', 'lucide-react', 'react-icons'],
          form: ['react-hook-form', '@hookform/resolvers', 'zod'],
          state: ['zustand', '@tanstack/react-query', 'axios']
        }
      }
    }
  },
  server: {
    port: 3001,
    allowedHosts: ["fanglike-santa-boredly.ngrok-free.dev"], // ✅ Add ngrok domain here
    host: true, // ✅ Ensure it listens on all network interfa
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
    },
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
