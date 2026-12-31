import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { PrismaClient } from '../generated/prisma/client.ts'
import { DB_URL } from './url.ts'

export const createPrisma = (url = DB_URL) => new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url, timeout: 3000 }),
  transactionOptions: { maxWait: 10000, timeout: 30000 }, // em ms
})
