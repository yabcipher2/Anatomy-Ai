import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@anatomy-ai/i18n': path.resolve(__dirname, '../../packages/i18n/index.ts'),
    },
  },
  server: {
    allowedHosts: ['pub-chevy-day-nutten.trycloudflare.com'],
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  ssr: {
    noExternal: ['i18next', 'react-i18next'],
  },
  optimizeDeps: {
    include: ['i18next', 'react-i18next'],
  },
});
