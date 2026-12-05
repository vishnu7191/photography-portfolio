import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { inlineCriticalCss } from './scripts/vite-inline-critical-css';

export default defineConfig({
  plugins: [react(), inlineCriticalCss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        // Route-level splitting is handled by React.lazy. These groups keep
        // long-lived vendor code in chunks that survive application deploys,
        // so returning visitors re-download only what actually changed.
        // (Vite 8 bundles with Rolldown, hence `codeSplitting.groups`.)
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router)/ },
            { name: 'mui', test: /node_modules[\\/](@mui|@emotion)[\\/]/ },
            { name: 'motion', test: /node_modules[\\/](motion|framer-motion|lenis)[\\/]/ },
            { name: 'lightbox', test: /node_modules[\\/]photoswipe[\\/]/ },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
});
