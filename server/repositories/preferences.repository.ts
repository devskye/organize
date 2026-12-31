import type { Preference } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

export const preferencesRepository = listRepository<ItemOf<'preferencias'>, RowOf<Preference>>({
  table: (db) => db.preference,
  toRow: ({ id, value }) => ({ id, value: JSON.stringify(value) }),
  fromRow: ({ id, value }) => ({ id, value: JSON.parse(value) }),
})
