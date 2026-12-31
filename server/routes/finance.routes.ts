import { Router } from 'express'
import type { financeController } from '../controllers/finance.controller.ts'
import { validateQuery } from '../middlewares/validate.ts'
import { FINANCE_QUERIES as Q } from '../schemas/finance.schema.ts'

export function financeRoutes(controller: ReturnType<typeof financeController>) {
  const routes = Router()
  routes.get('/financeiro/mes', validateQuery(Q.month), controller.month)
  routes.get('/financeiro/fatura', validateQuery(Q.bill), controller.bill)
  routes.get('/financeiro/vencimento', validateQuery(Q.billOf), controller.billOf)
  routes.get('/financeiro/busca', validateQuery(Q.search), controller.search)
  routes.get('/financeiro/inicio', validateQuery(Q.home), controller.home)
  return routes
}
