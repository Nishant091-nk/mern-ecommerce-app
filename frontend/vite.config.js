import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        // target: 'http://localhost:5000',
        target: 'https://e-commerce-1-6ovv.onrender.com',
        changeOrigin: true,
      }
    }
  }
})
