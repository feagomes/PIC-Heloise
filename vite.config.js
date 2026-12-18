import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { api } from './src/api/routes.js'

export default defineConfig({
  plugins: [react(), api()],
  build: {
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom/client'] } },
    },
  },
})
