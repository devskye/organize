import { Router } from 'express'
import type { accountsController } from '../controllers/accounts.controller.ts'
import { rateLimit } from '../middlewares/rate-limit.ts'
import { validate } from '../middlewares/validate.ts'
import { SignIn, SignUp } from '../schemas/accounts.schema.ts'

export function accountsRoutes(controller: ReturnType<typeof accountsController>) {
  const routes = Router()
  routes.get('/me', controller.me)
  routes.post('/criar', validate(SignUp), rateLimit(40), controller.signUp)
  routes.post('/entrar', validate(SignIn), rateLimit(10, (req) => req.body.email), controller.signIn)
  routes.post('/sair', controller.signOut)
  return routes
}
