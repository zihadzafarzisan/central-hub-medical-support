import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configured with relative base so static dist/ deploys cleanly on Vercel, Netlify, or GitHub Pages
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
