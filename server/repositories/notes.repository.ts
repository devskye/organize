import type { Note } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

export const notesRepository = listRepository<ItemOf<'notas'>, RowOf<Note>>({
  table: (db) => db.note,
  toRow: ({ id, kind, title, text, url, pinned, changed }) => ({ id, kind, title, text, url, pinned, changed }),
  fromRow: ({ id, kind, title, text, url, pinned, changed }) => ({ id, kind, title, text, url, pinned, changed }),
})
