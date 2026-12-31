// Contas: criar, entrar, sair e saber quem está logado
import type { RequestHandler } from 'express'
import { hashPassword, passwordMatches } from '../auth/password.ts'
import type { Sessions } from '../auth/sessions.ts'
import { check } from '../errors.ts'
import type { Handler } from '../middlewares/validate.ts'
import type { UsersRepository } from '../repositories/users.repository.ts'
import type { SignIn, SignUp } from '../schemas/accounts.schema.ts'

const answer = (user?: { name: string; email: string }) => ({ user: user ? { name: user.name, email: user.email } : null })

export function accountsController(users: UsersRepository, sessions: Sessions) {
  const me: RequestHandler = async (req, res) => { res.json(answer(await sessions.current(req))) }

  const signUp: Handler<typeof SignUp> = async (req, res) => {
    const { name, email, password } = req.body
    const user = await users.create({ name, email, ...await hashPassword(password) })
    check(user, 'Já existe uma conta com esse e-mail.', 409)
    await sessions.start(req, res, user.id)
    res.status(201).json(answer(user))
  }

  const signIn: Handler<typeof SignIn> = async (req, res) => {
    const user = await users.findByEmail(req.body.email)
    check(await passwordMatches(req.body.password, user) && user, 'E-mail ou senha errados.', 401)
    await sessions.start(req, res, user.id)
    res.json(answer(user))
  }

  const signOut: RequestHandler = async (req, res) => {
    await sessions.end(req, res)
    res.json(answer())
  }

  return { me, signUp, signIn, signOut }
}
