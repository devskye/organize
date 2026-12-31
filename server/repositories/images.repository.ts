import type { PrismaClient } from '../generated/prisma/client.ts'
import type { Slot } from '../schemas/images.schema.ts'

export const imagesRepository = (prisma: PrismaClient) => ({
  list: (userId: number) => prisma.image.findMany({ where: { userId }, select: { slot: true, position: true, changed: true } }),
  find: (userId: number, slot: Slot) => prisma.image.findUnique({ where: { userId_slot: { userId, slot } } }),
  save: (userId: number, slot: Slot, image: { type: string; data: Uint8Array<ArrayBuffer>; position: number }) => {
    const row = { ...image, changed: Date.now() }
    return prisma.image.upsert({ where: { userId_slot: { userId, slot } }, create: { userId, slot, ...row }, update: row })
  },
  /** devolve false se não há imagem nesse lugar */
  move: async (userId: number, slot: Slot, position: number) => (await prisma.image.updateMany({ where: { userId, slot }, data: { position } })).count > 0,
  remove: (userId: number, slot: Slot) => prisma.image.deleteMany({ where: { userId, slot } }),
})
export type ImagesRepository = ReturnType<typeof imagesRepository>
