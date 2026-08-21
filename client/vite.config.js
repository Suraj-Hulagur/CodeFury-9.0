import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The client never calls the Express API by absolute URL. It always fetches
// `/api/...`, and this proxy points that at the local server in dev. In
// production the two are deployed separately and VITE_API_URL takes over
// (see src/lib/api.js), so no component ever hardcodes a host.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
