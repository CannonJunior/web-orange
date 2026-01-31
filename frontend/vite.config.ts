import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Generate sourcemaps for debugging
    sourcemap: true,
  },
  server: {
    // Dev server port (for standalone frontend development)
    port: 5173,
    proxy: {
      // Proxy API and WebSocket requests to backend during development
      '/api': {
        target: 'http://localhost:9091',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://localhost:9091',
        ws: true,
      },
      '/health': {
        target: 'http://localhost:9091',
        changeOrigin: true,
      },
    },
  },
  // Use relative paths for assets (works when served from any base path)
  base: '/',
})
