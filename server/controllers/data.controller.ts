// Dados da conta: ler tudo e gravar só o que mudou
import type { RequestHandler } from 'express'
import { userOf } from '../middlewares/auth.ts'
import type { Handler } from '../middlewares/validate.ts'
import type { DataRepository } from '../repositories/data.repository.ts'
import { withFixed } from '../services/finance.rules.ts'
import type { DataChanges } from '../schemas/data.schema.ts'

export function dataController(repository: DataRepository) {
  const list: RequestHandler = async (_req, res) => {
    const { id, email } = userOf(res)
    const data = await repository.findAll(id)
    res.json({ email, data: { ...data, categorias: withFixed(data.categorias) } })
  }

  const save: Handler<typeof DataChanges> = async (req, res) => {
    await repository.applyChanges(userOf(res).id, req.body.changes)
    res.json({ ok: true })
  }

  return { list, save }
}
