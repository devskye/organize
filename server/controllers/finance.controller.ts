// Financeiro: responde com as contas prontas. O cálculo fica em services/.
import type { RequestHandler } from 'express'
import { userOf } from '../middlewares/auth.ts'
import { queryOf } from '../middlewares/validate.ts'
import { FINANCE_QUERIES as Q } from '../schemas/finance.schema.ts'
import type { FinanceService } from '../services/finance.service.ts'

export function financeController(service: FinanceService) {
  const month: RequestHandler = async (_req, res) => { res.json(await service.month(userOf(res).id, queryOf(res, Q.month))) }
  const bill: RequestHandler = async (_req, res) => { res.json(await service.bill(userOf(res).id, queryOf(res, Q.bill))) }
  const billOf: RequestHandler = async (_req, res) => { res.json(await service.billOf(userOf(res).id, queryOf(res, Q.billOf))) }
  const search: RequestHandler = async (_req, res) => { res.json(await service.search(userOf(res).id, queryOf(res, Q.search))) }
  const home: RequestHandler = async (_req, res) => { res.json(await service.home(userOf(res).id, queryOf(res, Q.home))) }
  return { month, bill, billOf, search, home }
}
