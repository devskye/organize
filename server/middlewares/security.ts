import type { RequestHandler } from 'express'
import { check } from '../errors.ts'

/** Só aceita gravação vinda do próprio site, em JSON */
export const sameSite: RequestHandler = (req, _res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const { origin, host } = req.headers
    check(!origin || (URL.canParse(origin) && new URL(origin).host === host), 'Origem não permitida.', 403)
    check(req.is('application/json'), 'Formato inválido.', 415)
  }
  next()
}

/** As respostas da API nunca ficam guardadas no navegador */
export const noCache: RequestHandler = (_req, res, next) => {
  res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  next()
}
