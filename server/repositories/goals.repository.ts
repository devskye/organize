import type { Goal } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

export const goalsRepository = listRepository<ItemOf<'metas'>, RowOf<Goal>>({
  table: (db) => db.goal,
  toRow: ({ id, name, icon, target, saved }) => ({ id, name, icon, target, saved }),
  fromRow: ({ id, name, icon, target, saved }) => ({ id, name, icon, target, saved }),
})
