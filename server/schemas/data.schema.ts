// Formato de cada lista. Campo que não está aqui é descartado: para criar um, mude também prisma/schema.prisma e o repository.
import { z } from 'zod'

const id = z.string().min(1).max(64)
const name = z.string().min(1).max(2000)
const long = z.string().max(50000)
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const month = z.string().regex(/^\d{4}-\d{2}$/)
const cents = z.int().min(0)
const cell = z.int().min(0).max(1000)
const webLink = z.string().max(4000).refine((s) => s === '' || /^https?:\/\//i.test(s))

export const COLLECTIONS = {
  tarefas: z.object({
    id, title: name, notes: long, date: day.nullable(), period: z.string(), status: z.enum(['todo', 'doing', 'done']), priority: z.string(), project: z.string(), leaf: z.boolean().optional(),
    checklist: z.array(z.object({ id, text: z.string().max(2000), done: z.boolean() })),
  }),
  habitos: z.object({ id, name, icon: z.string(), color: z.string(), days: z.array(z.int().min(0).max(6)), time: z.string(), done: z.array(day), start: day }),
  agenda: z.object({ id, title: name, date: day, type: z.string(), time: z.string(), end: z.string(), repeat: z.string(), place: z.string(), notes: long, skip: z.array(day).optional(), until: z.string().optional() }),
  notas: z.object({ id, kind: id, title: z.string().max(2000), text: long, url: webLink, pinned: z.boolean(), changed: z.string() }),
  pastas: z.object({ id, name, icon: z.string(), color: z.string(), custom: z.literal(true) }),
  lancamentos: z.object({ id, type: z.enum(['in', 'out']), title: name, amount: cents, date: day, category: z.string(), cardId: z.string(), times: z.int().min(0), paid: z.array(month), end: z.string() }),
  categorias: z.object({ id, name, type: z.enum(['in', 'out']), icon: z.string(), budget: cents, hidden: z.boolean().optional() }),
  cartoes: z.object({ id, name, tag: z.string(), color: z.string(), close: z.int().min(1).max(31), due: z.int().min(1).max(31) }),
  metas: z.object({ id, name, icon: z.string(), target: cents, saved: cents }),
  // tema, visão das telas e posição dos quadros da Início
  preferencias: z.object({ id, value: z.union([z.string().max(40), z.array(z.object({ id, x: cell, y: cell, w: cell, h: cell })).max(30)]) }),
}
export type Collection = keyof typeof COLLECTIONS
export type ItemOf<K extends Collection> = z.output<(typeof COLLECTIONS)[K]>
export const NAMES = Object.keys(COLLECTIONS) as Collection[]

// O que mudou em uma coleção: itens novos ou editados, ids excluídos e, se mudou, a ordem
const changesOf = <T extends z.ZodType>(item: T) => z.strictObject({
  save: z.array(item).max(5000).default([]),
  remove: z.array(id).max(5000).default([]),
  order: z.array(id).max(10000).optional(),
}).optional()

export const DataChanges = z.strictObject({
  email: z.string(), // conta que a tela acha que está aberta
  changes: z.strictObject(Object.fromEntries(NAMES.map((n) => [n, changesOf(COLLECTIONS[n])]))),
})
export type AllChanges = z.output<typeof DataChanges>['changes']
