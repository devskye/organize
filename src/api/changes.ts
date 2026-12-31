// Compara o que o servidor tem com o que está na tela, item por item
import type { Changes, Data, Item } from '../types.ts'

const text = (value: unknown) => JSON.stringify(value)
type Lists = Record<string, Item[]>

export function diff(from: Data, to: Data): Changes {
  const base = from as unknown as Lists, data = to as unknown as Lists
  const changes: Changes = {}
  for (const name of Object.keys(data)) {
    const before = new Map(base[name].map((i) => [i.id, text(i)]))
    const now = new Set(data[name].map((i) => i.id))
    const save = data[name].filter((i) => before.get(i.id) !== text(i))
    const remove = base[name].filter((i) => !now.has(i.id)).map((i) => i.id)
    const order = data[name].map((i) => i.id)
    // o servidor põe item novo no fim; só manda a ordem se ela for outra
    const expected = merge(base, { [name]: { save, remove } })[name].map((i) => i.id)
    const moved = text(expected) !== text(order)
    if (save.length || remove.length || moved) changes[name] = { save, remove, ...(moved ? { order } : {}) }
  }
  return changes
}

// aplica as mudanças por cima dos dados (usado quando havia algo ainda não enviado)
export const apply = (data: Data, changes: Changes) => merge(data as unknown as Lists, changes) as unknown as Data

function merge(data: Lists, changes: Changes): Lists {
  const next = { ...data }
  for (const [name, { save, remove, order }] of Object.entries(changes)) {
    if (!next[name]) continue
    const items = new Map(next[name].filter((i) => !remove.includes(i.id)).map((i) => [i.id, i]))
    for (const item of save) items.set(item.id, item)
    const list = [...items.values()]
    if (order) {
      const place = new Map(order.map((id, n) => [id, n]))
      list.sort((a, b) => (place.get(a.id) ?? 1e9) - (place.get(b.id) ?? 1e9))
    }
    next[name] = list
  }
  return next
}
