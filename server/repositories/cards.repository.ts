import type { Card } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

export const cardsRepository = listRepository<ItemOf<'cartoes'>, RowOf<Card>>({
  table: (db) => db.card,
  toRow: ({ id, name, tag, color, close, due }) => ({ id, name, tag, color, close, due }),
  fromRow: ({ id, name, tag, color, close, due }) => ({ id, name, tag, color, close, due }),
  // as compras do cartão excluído continuam nos lançamentos
  beforeRemove: (db, userId, ids) => db.entry.updateMany({ where: { userId, cardId: { in: ids } }, data: { cardId: null } }),
})
