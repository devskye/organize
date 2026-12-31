import type { PrismaClient } from '../generated/prisma/client.ts'
import { cardsRepository } from './cards.repository.ts'
import { categoriesRepository } from './categories.repository.ts'
import { entriesRepository } from './entries.repository.ts'

/** Só o que as contas do Financeiro usam */
export const financeRepository = (prisma: PrismaClient) => ({
  find: (userId: number) => prisma.$transaction(async (tx) => ({
    entries: await entriesRepository.findAll(tx, userId),
    categories: await categoriesRepository.findAll(tx, userId),
    cards: await cardsRepository.findAll(tx, userId),
  })),
})
export type FinanceRepository = ReturnType<typeof financeRepository>
