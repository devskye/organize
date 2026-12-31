import type { Folder } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

export const foldersRepository = listRepository<ItemOf<'pastas'>, RowOf<Folder>>({
  table: (db) => db.folder,
  toRow: ({ id, name, icon, color }) => ({ id, name, icon, color }),
  fromRow: ({ id, name, icon, color }) => ({ id, name, icon, color, custom: true }),
})
