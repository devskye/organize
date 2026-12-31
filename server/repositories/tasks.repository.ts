import type { ChecklistItem, Task } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

type TaskItem = ItemOf<'tarefas'>

export const tasksRepository = listRepository<TaskItem, RowOf<Task>, Omit<ChecklistItem, 'userId' | 'taskId'>>({
  table: (db) => db.task,
  toRow: ({ id, title, notes, date, period, status, priority, project, leaf = false }) => ({ id, title, notes, date, period, status, priority, project, leaf }),
  fromRow: ({ id, title, notes, date, period, status, priority, project, leaf }, checklist) => ({
    id, title, notes, date, period, status: status as TaskItem['status'], priority, project, leaf, checklist: checklist.map(({ id, text, done }) => ({ id, text, done })),
  }),
  parts: {
    table: (db) => db.checklistItem, parent: 'taskId', orderBy: 'position',
    toRows: ({ checklist }) => [...new Map(checklist.map((i) => [i.id, i])).values()].map(({ id, text, done }, position) => ({ id, position, text, done })),
  },
})
