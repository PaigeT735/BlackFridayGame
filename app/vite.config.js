import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `npm run build` writes the static site into ../website so the landing
// page's "Enter website" button opens it. `npm run build:server` writes to
// dist/ for running with server.js (adds store catalogue search).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  build: mode === 'server'
    ? { outDir: 'dist', emptyOutDir: true }
    : { outDir: '../website', emptyOutDir: true },
  server: { proxy: { '/api': 'http://localhost:8787' } },
}));
