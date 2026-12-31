import type { Habit, HabitCheck } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

export const habitsRepository = listRepository<ItemOf<'habitos'>, RowOf<Habit>, Pick<HabitCheck, 'date'>>({
  table: (db) => db.habit,
  toRow: ({ id, name, icon, color, days, time, start }) => ({ id, name, icon, color, days: days.join(), time, start }),
  fromRow: ({ id, name, icon, color, days, time, start }, checks) => ({
    id, name, icon, color, days: days ? days.split(',').map(Number) : [], time, done: checks.map((c) => c.date), start,
  }),
  parts: { table: (db) => db.habitCheck, parent: 'habitId', orderBy: 'date', toRows: ({ done }) => [...new Set(done)].map((date) => ({ date })) },
})
