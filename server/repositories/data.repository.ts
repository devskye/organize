// Junta as listas da conta: lê todas de uma vez e grava as mudanças de várias na mesma transação
import type { PrismaClient } from '../generated/prisma/client.ts'
import { NAMES, type AllChanges, type Collection, type ItemOf } from '../schemas/data.schema.ts'
import { cardsRepository } from './cards.repository.ts'
import { categoriesRepository } from './categories.repository.ts'
import { entriesRepository } from './entries.repository.ts'
import { eventsRepository } from './events.repository.ts'
import { foldersRepository } from './folders.repository.ts'
import { goalsRepository } from './goals.repository.ts'
import { habitsRepository } from './habits.repository.ts'
import type { Changes, Db } from './list.repository.ts'
import { notesRepository } from './notes.repository.ts'
import { preferencesRepository } from './preferences.repository.ts'
import { tasksRepository } from './tasks.repository.ts'

interface List<Item> { findAll(db: Db, userId: number): Promise<Item[]>; applyChanges(db: Db, userId: number, changes: Changes<Item>): Promise<void> }

const lists: { [K in Collection]: List<ItemOf<K>> } = {
  tarefas: tasksRepository,
  habitos: habitsRepository,
  agenda: eventsRepository,
  notas: notesRepository,
  pastas: foldersRepository,
  lancamentos: entriesRepository,
  categorias: categoriesRepository,
  cartoes: cardsRepository,
  metas: goalsRepository,
  preferencias: preferencesRepository,
}
// os cartões são gravados antes dos lançamentos, que apontam para eles
const SAVE_ORDER: Collection[] = ['cartoes', ...NAMES.filter((n) => n !== 'cartoes')]

export const dataRepository = (prisma: PrismaClient) => ({
  findAll: (userId: number) => prisma.$transaction(async (tx) => {
    const data: Partial<Record<Collection, unknown[]>> = {}
    for (const name of NAMES) data[name] = await lists[name].findAll(tx, userId)
    return data as { [K in Collection]: ItemOf<K>[] }
  }),
  /** grava tudo ou nada */
  applyChanges: (userId: number, changes: AllChanges) => prisma.$transaction(async (tx) => {
    const apply = async <K extends Collection>(name: K) => {
      const change = changes[name] as Changes<ItemOf<K>> | undefined
      if (change) await (lists[name] as List<ItemOf<K>>).applyChanges(tx, userId, change)
    }
    for (const name of SAVE_ORDER) await apply(name)
  }),
})
export type DataRepository = ReturnType<typeof dataRepository>
