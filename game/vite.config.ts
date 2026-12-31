import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  css: {
    postcss: {
      plugins: [],
    },
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
