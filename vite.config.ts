import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
// Dev proxy: browser calls /api/* on this server, Vite forwards to your ML backend (avoids CORS).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return { plugins: [react()], server: { proxy: env.BACKEND_URL ? { '/api': { target: env.BACKEND_URL, changeOrigin: true, rewrite: p => p.replace(/^\/api/, '') } } : {} } }
})
