import { defineConfig } from 'prisma/config'
import { DB_URL } from './server/database/url.ts'

// o Prisma Studio (npm run db:view) só aceita o caminho escrito como file:///C:/...
const url = process.argv.includes('studio') ? DB_URL.replace(/^file:\/?/, 'file:///') : DB_URL

export default defineConfig({
  schema: 'server/prisma/schema.prisma',
  migrations: { path: 'server/prisma/migrations' },
  datasource: { url },
})
