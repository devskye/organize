import type { Request, RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { check } from '../errors.ts'

const WINDOW = 15 * 60000

/** Trava depois de `max` tentativas em 15 minutos. Se der certo, a contagem daquela chave recomeça. */
export function rateLimit<B>(max: number, keyOf?: (req: Request<ParamsDictionary, unknown, B>) => string): RequestHandler<ParamsDictionary, unknown, B> {
  const tries = new Map<string, { count: number; until: number }>()
  return (req, res, next) => {
    const now = Date.now(), key = keyOf?.(req) ?? ''
    if (tries.size > 5000) for (const [k, t] of tries) if (t.until < now) tries.delete(k)
    const t = tries.get(key)
    if (!t || t.until < now) tries.set(key, { count: 1, until: now + WINDOW })
    else check(++t.count <= max, 'Muitas tentativas. Espere 15 minutos.', 429)
    if (keyOf) res.on('finish', () => { if (res.statusCode < 400) tries.delete(key) })
    next()
  }
}
