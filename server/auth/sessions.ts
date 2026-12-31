// Login aberto: um código no cookie do navegador; no banco fica só o hash dele
import { createHash, randomBytes } from 'node:crypto'
import type { Request, Response } from 'express'
import type { SessionsRepository } from '../repositories/sessions.repository.ts'

const DURATION = 30 * 86400000 // 30 dias
const COOKIE = 'organize_floresta_sessao' // nome diferente do Organize Finanças: no localhost os dois dividem os cookies
const sha = (token: string) => createHash('sha256').update(token).digest('hex')

export function createSessions(repository: SessionsRepository) {
  const tokenOf = (req: Request) => new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]+)`).exec(req.headers.cookie ?? '')?.[1]
  const cookie = (req: Request) => ({ httpOnly: true, sameSite: 'strict', path: '/', secure: req.secure || req.headers['x-forwarded-proto'] === 'https' } as const)
  return {
    /** quem está logado, se houver alguém */
    current: async (req: Request) => {
      const token = tokenOf(req)
      return token ? repository.findUser(sha(token)) : undefined
    },
    start: async (req: Request, res: Response, userId: number) => {
      const token = randomBytes(32).toString('base64url')
      await repository.create(sha(token), userId, Date.now() + DURATION)
      res.cookie(COOKIE, token, { ...cookie(req), maxAge: DURATION })
    },
    end: async (req: Request, res: Response) => {
      const token = tokenOf(req)
      if (token) await repository.remove(sha(token))
      res.clearCookie(COOKIE, cookie(req))
    },
  }
}
export type Sessions = ReturnType<typeof createSessions>
