import { Router } from 'express'
import type { dataController } from '../controllers/data.controller.ts'
import { sameAccount } from '../middlewares/auth.ts'
import { validate } from '../middlewares/validate.ts'
import { DataChanges } from '../schemas/data.schema.ts'

export function dataRoutes(controller: ReturnType<typeof dataController>) {
  const routes = Router()
  routes.get('/dados', controller.list)
  routes.patch('/dados', validate(DataChanges), sameAccount(), controller.save)
  return routes
}
