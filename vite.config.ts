import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// no `npm run dev`, a API (Express) roda junto com o Vite, na mesma porta
const api: Plugin = {
  name: 'api',
  async configureServer(server) {
    const { createApp } = await import('./server/app.ts')
    server.middlewares.use(createApp())
  },
}

export default defineConfig({
  root: 'web',
  build: { outDir: '../dist', emptyOutDir: true },
  plugins: [react(), tailwindcss(), api],
  server: { port: 5210, strictPort: true },
})
