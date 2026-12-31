import type { PrismaClient, User } from '../generated/prisma/client.ts'

export const usersRepository = (prisma: PrismaClient) => ({
  findByEmail: (email: string) => prisma.user.findUnique({ where: { email } }),

  /** devolve null se o e-mail já tem conta */
  create: async (user: Pick<User, 'name' | 'email' | 'salt' | 'hash'>) => {
    try { return await prisma.user.create({ data: user }) } catch (error) {
      if ((error as { code?: string }).code === 'P2002') return null // valor repetido em campo único
      throw error
    }
  },
})
export type UsersRepository = ReturnType<typeof usersRepository>
