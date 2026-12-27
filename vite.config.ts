import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const CHERRI_UPSTREAM = process.env.CHERRI_MUSIC_API || 'https://tidal.xf8n.lol';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/cherri': {
        target: CHERRI_UPSTREAM,
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/cherri/, ''),
      },
    },
  },
  preview: {
    proxy: {
      '/api/cherri': {
        target: CHERRI_UPSTREAM,
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/cherri/, ''),
      },
    },
  },
});
