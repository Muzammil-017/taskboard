import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development (npm run dev), Vite forwards /api calls to the API.
// In production there is no Vite: the built files are static, and
// something else must forward /api to the API. That part is your job.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.API_URL || 'http://localhost:5000',
    },
  },
});
