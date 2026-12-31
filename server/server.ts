// Servidor de produção: entrega o site pronto (dist) e a API. Use com `npm start`.
import express from 'express'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.ts'

const PORT = Number(process.env.PORT) || 5210
const DIST = fileURLToPath(new URL('../dist', import.meta.url))

const app = createApp()
app.use((_req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY' }); next() })
app.use(express.static(DIST))
app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: DIST }))
app.listen(PORT, () => console.log(`Organize em http://localhost:${PORT}`))
