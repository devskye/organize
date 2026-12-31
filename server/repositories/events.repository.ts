import type { Event, EventSkip } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

export const eventsRepository = listRepository<ItemOf<'agenda'>, RowOf<Event>, Pick<EventSkip, 'date'>>({
  table: (db) => db.event,
  toRow: ({ id, title, date, type, time, end, repeat, place, notes, until = '' }) => ({ id, title, date, type, time, end, repeat, place, notes, until }),
  fromRow: ({ id, title, date, type, time, end, repeat, place, notes, until }, skips) => ({
    id, title, date, type, time, end, repeat, place, notes, until, skip: skips.map((s) => s.date),
  }),
  parts: { table: (db) => db.eventSkip, parent: 'eventId', orderBy: 'date', toRows: ({ skip = [] }) => [...new Set(skip)].map((date) => ({ date })) },
})
