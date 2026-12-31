// O que toda lista da conta (tarefas, hábitos, cartões...) tem em comum: ler na ordem, gravar, excluir e reordenar.
// Cada repository só diz qual é a tabela e como um item vira linha (`toRow`) e volta (`fromRow`).
import type { Prisma } from '../generated/prisma/client.ts'

export type Db = Prisma.TransactionClient
export interface Changes<Item> { save: Item[]; remove: string[]; order?: string[] }
/** Linha de uma tabela sem o que esta parte cuida: a conta e a posição */
export type RowOf<T> = Omit<T, 'userId' | 'position'>

type Args = Record<string, unknown>
interface Table { findMany(args: Args): Promise<any[]>; createMany(args: Args): Promise<unknown>; update(args: Args): Promise<unknown>; deleteMany(args: Args): Promise<unknown> }

interface Options<Item, Row, Part> {
  table: (db: Db) => unknown
  toRow: (item: Item) => Row
  fromRow: (row: Row, parts: Part[]) => Item
  /** tabela com as partes de cada item, como o checklist de uma tarefa. `parent` é a coluna que aponta para o item */
  parts?: { table: (db: Db) => unknown; parent: string; orderBy: string; toRows: (item: Item) => Part[] }
  beforeSave?: (db: Db, userId: number, items: Item[]) => Promise<Item[]>
  beforeRemove?: (db: Db, userId: number, ids: string[]) => Promise<unknown>
}

export function listRepository<Item extends { id: string }, Row, Part = never>({ toRow, fromRow, parts, beforeSave, beforeRemove, ...options }: Options<Item, Row, Part>) {
  const table = (db: Db) => options.table(db) as Table
  const partTable = (db: Db) => parts!.table(db) as Table

  async function findAll(db: Db, userId: number): Promise<Item[]> {
    const rows = await table(db).findMany({ where: { userId }, orderBy: { position: 'asc' } })
    const own = Map.groupBy(parts ? await partTable(db).findMany({ where: { userId }, orderBy: { [parts.orderBy]: 'asc' } }) : [], (p) => p[parts!.parent])
    return rows.map((row) => fromRow(row, own.get(row.id) ?? []))
  }

  async function save(db: Db, userId: number, items: Item[], positions: Map<string, number>) {
    let last = Math.max(-1, ...positions.values())
    const created: object[] = []
    for (const item of items) {
      const row = toRow(item)
      if (positions.has(item.id)) await table(db).update({ where: { userId_id: { userId, id: item.id } }, data: row })
      else { created.push({ ...row, userId, position: ++last }); positions.set(item.id, last) } // item novo entra no fim
    }
    if (created.length) await table(db).createMany({ data: created })
    if (!parts) return
    await partTable(db).deleteMany({ where: { userId, [parts.parent]: { in: items.map((i) => i.id) } } })
    const rows = items.flatMap((item) => parts.toRows(item).map((part) => ({ ...part, userId, [parts.parent]: item.id })))
    if (rows.length) await partTable(db).createMany({ data: rows })
  }

  async function applyChanges(db: Db, userId: number, changes: Changes<Item>) {
    if (changes.remove.length) {
      await beforeRemove?.(db, userId, changes.remove)
      await table(db).deleteMany({ where: { userId, id: { in: changes.remove } } })
    }
    const saved = await table(db).findMany({ where: { userId }, select: { id: true, position: true } })
    const positions = new Map<string, number>(saved.map((r) => [r.id, r.position]))

    const items = [...new Map(changes.save.map((i) => [i.id, i])).values()] // repetido: vale o último
    if (items.length) await save(db, userId, beforeSave ? await beforeSave(db, userId, items) : items, positions)

    for (const [position, id] of (changes.order ?? []).entries()) {
      if (positions.has(id) && positions.get(id) !== position) await table(db).update({ where: { userId_id: { userId, id } }, data: { position } })
    }
  }

  return { findAll, applyChanges }
}
