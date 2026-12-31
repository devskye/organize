import type { Entry, EntryPayment } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

type EntryItem = ItemOf<'lancamentos'>

// Na tela, "sem cartão" é um texto vazio; no banco é null
export const entriesRepository = listRepository<EntryItem, RowOf<Entry>, Pick<EntryPayment, 'month'>>({
  table: (db) => db.entry,
  toRow: ({ id, type, title, amount, date, category, cardId, times, end }) => ({ id, type, title, amount, date, category, cardId: cardId || null, times, end }),
  fromRow: ({ id, type, title, amount, date, category, cardId, times, end }, payments) => ({
    id, type: type as EntryItem['type'], title, amount, date, category, cardId: cardId ?? '', times, paid: payments.map((p) => p.month), end,
  }),
  parts: { table: (db) => db.entryPayment, parent: 'entryId', orderBy: 'month', toRows: ({ paid }) => [...new Set(paid)].map((month) => ({ month })) },
  // o cartão pode ter sido excluído em outro aparelho: o lançamento fica, sem cartão
  beforeSave: async (db, userId, items) => {
    if (!items.some((i) => i.cardId)) return items
    const cards = new Set((await db.card.findMany({ where: { userId }, select: { id: true } })).map((c) => c.id))
    return items.map((i) => (cards.has(i.cardId) ? i : { ...i, cardId: '' }))
  },
})
