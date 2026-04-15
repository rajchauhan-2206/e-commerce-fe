import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://166.0.242.87:9005', // Replace with backend url if different
        changeOrigin: true,
      }
    }
  }
})
