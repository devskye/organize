// API do Organize (Express). Rotas: /api/me, /api/criar, /api/entrar, /api/sair, /api/dados, /api/imagens e /api/financeiro/...
// Caminho de um pedido: rota -> middlewares -> controller -> service (contas) -> repository -> banco
import express from 'express'
import { createSessions } from './auth/sessions.ts'
import { accountsController } from './controllers/accounts.controller.ts'
import { dataController } from './controllers/data.controller.ts'
import { financeController } from './controllers/finance.controller.ts'
import { imagesController } from './controllers/images.controller.ts'
import { createPrisma } from './database/prisma.ts'
import { Problem } from './errors.ts'
import { requireAuth } from './middlewares/auth.ts'
import { errorHandler } from './middlewares/error-handler.ts'
import { noCache, sameSite } from './middlewares/security.ts'
import { dataRepository } from './repositories/data.repository.ts'
import { financeRepository } from './repositories/finance.repository.ts'
import { imagesRepository } from './repositories/images.repository.ts'
import { sessionsRepository } from './repositories/sessions.repository.ts'
import { usersRepository } from './repositories/users.repository.ts'
import { accountsRoutes } from './routes/accounts.routes.ts'
import { dataRoutes } from './routes/data.routes.ts'
import { financeRoutes } from './routes/finance.routes.ts'
import { imagesRoutes } from './routes/images.routes.ts'
import { financeService } from './services/finance.service.ts'

export function createApp(prisma = createPrisma()) {
  const sessions = createSessions(sessionsRepository(prisma))

  const api = express.Router()
  api.use(noCache, sameSite, express.json({ limit: '4mb' }))
  api.use(accountsRoutes(accountsController(usersRepository(prisma), sessions)))
  api.use(requireAuth(sessions)) // daqui para baixo, só com login
  api.use(dataRoutes(dataController(dataRepository(prisma))))
  api.use(financeRoutes(financeController(financeService(financeRepository(prisma)))))
  api.use(imagesRoutes(imagesController(imagesRepository(prisma))))
  api.use(() => { throw new Problem(404, 'Não encontrado.') })

  const app = express()
  app.disable('x-powered-by')
  app.use('/api', api, errorHandler)
  return app
}
