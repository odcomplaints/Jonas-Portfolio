import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import localAdmin from './admin/vite-admin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localAdmin()],
  assetsInclude: ['**/*.glb'],
  server: {
    host: true
  }
})
