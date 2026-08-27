import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    fs: {
      allow: [
        // Allow serving files from the monorepo root
        path.resolve(__dirname, '..')
      ]
    }
  }
});
