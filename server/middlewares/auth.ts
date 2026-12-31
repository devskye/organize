import type { RequestHandler, Response } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import type { Sessions } from '../auth/sessions.ts'
import { check } from '../errors.ts'
import type { CurrentUser } from '../repositories/sessions.repository.ts'

/** Só passa quem está logado; depois dele, use `userOf(res)` */
export const requireAuth = (sessions: Sessions): RequestHandler => async (req, res, next) => {
  const user = await sessions.current(req)
  check(user, 'Entre na sua conta.', 401)
  res.locals.user = user
  next()
}
export const userOf = (res: Response) => res.locals.user as CurrentUser

/**
 * A tela diz de qual conta são os dados que está enviando. Se em outra aba a pessoa entrou com outra conta,
 * o login do navegador mudou, e sem isto os dados de uma conta seriam gravados na outra.
 */
export const sameAccount = <B extends { email: string }>(): RequestHandler<ParamsDictionary, unknown, B> => (req, res, next) => {
  check(req.body.email === userOf(res).email, 'Você entrou com outra conta em outra aba. Atualize a página.', 401)
  next()
}
