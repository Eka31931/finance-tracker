import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  // Относительные пути — чтобы сайт работал в подпапке (GitHub Pages).
  base: './',
  plugins: [react()],
});
