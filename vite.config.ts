import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          if (id.includes('/src/data/sq5Lessons')) {
            return 'data-sq5-lessons';
          }
          if (id.includes('/src/data/fundamentalsLessons')) {
            return 'data-fundamentals-lessons';
          }
          if (id.includes('/src/data/scenarios') || id.includes('/src/data/missions')) {
            return 'data-practice';
          }
          if (id.includes('/src/data/boothTools')) {
            return 'data-booth-tools';
          }
          return undefined;
        },
      },
    },
  },
});
