import { Router } from 'express'
import type { imagesController } from '../controllers/images.controller.ts'
import { sameAccount } from '../middlewares/auth.ts'
import { validate } from '../middlewares/validate.ts'
import { ImageRemove, ImageSave } from '../schemas/images.schema.ts'

export function imagesRoutes(controller: ReturnType<typeof imagesController>) {
  const routes = Router()
  routes.get('/imagens', controller.list)
  routes.get('/imagens/:slot', controller.show)
  routes.put('/imagens/:slot', validate(ImageSave), sameAccount(), controller.save)
  routes.delete('/imagens/:slot', validate(ImageRemove), sameAccount(), controller.remove)
  return routes
}
