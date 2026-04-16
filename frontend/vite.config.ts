import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  css: {
    postcss: './postcss.config.js',
  },

  server: {
    port: 3001,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },

  build: {
    // Target modern browsers — smaller output
    target: 'es2020',

    // No sourcemaps in production
    sourcemap: false,

    // Inline small assets
    assetsInlineLimit: 4096,

    // Split CSS per chunk for better caching
    cssCodeSplit: true,

    // Minify with esbuild (faster + smaller than terser)
    minify: 'esbuild',

    // Chunk size warning threshold
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // Manual chunk splitting — keeps vendor code separate for caching
        manualChunks: (id) => {
          // React core — smallest possible chunk, cached aggressively
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-core';
          }
          // Router
          if (id.includes('node_modules/react-router')) {
            return 'router';
          }
          // Axios
          if (id.includes('node_modules/axios')) {
            return 'axios';
          }
          // Lucide icons — large, separate chunk
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          // Toast notifications
          if (id.includes('node_modules/react-hot-toast')) {
            return 'toast';
          }
          // Tailwind utilities (clsx, tailwind-merge)
          if (id.includes('node_modules/clsx') || id.includes('node_modules/tailwind-merge')) {
            return 'utils';
          }
        },

        // Consistent file naming
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },

  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'axios',
      'react-hot-toast',
      'lucide-react',
      'clsx',
      'tailwind-merge',
    ],
  },
});
