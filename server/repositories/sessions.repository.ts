import type { PrismaClient } from '../generated/prisma/client.ts'

export const sessionsRepository = (prisma: PrismaClient) => ({
  /** a pessoa dona do login, se ele ainda vale */
  findUser: async (token: string) => {
    const session = await prisma.session.findUnique({
      where: { token, expires: { gt: Date.now() } }, select: { user: { select: { id: true, name: true, email: true } } },
    })
    return session?.user
  },
  /** abre um login e aproveita para apagar os vencidos */
  create: async (token: string, userId: number, expires: number) => {
    await prisma.session.deleteMany({ where: { expires: { lt: Date.now() } } })
    await prisma.session.create({ data: { token, userId, expires } })
  },
  remove: (token: string) => prisma.session.deleteMany({ where: { token } }),
})
export type SessionsRepository = ReturnType<typeof sessionsRepository>
/** quem está logado */
export type CurrentUser = NonNullable<Awaited<ReturnType<SessionsRepository['findUser']>>>
