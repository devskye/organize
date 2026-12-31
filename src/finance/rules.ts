// O que a tela do Financeiro decide sozinha. As contas (saldo, faturas, categorias, busca) vêm do backend.
import type { Category, Entry, Finance, Goal, MonthEntry } from '../types.ts'

/** marca ou desmarca os meses pagos dos lançamentos */
export const setPaid = (entries: Entry[], items: MonthEntry[], paid: boolean): Entry[] => entries.map((e) => {
  const months = items.filter((i) => i.id === e.id).map((i) => i.month)
  if (!months.length) return e
  const rest = e.paid.filter((m) => !months.includes(m))
  return { ...e, paid: paid ? [...rest, ...months] : rest }
})

const NO_CATEGORY: Category = { id: '', type: 'out', name: 'Sem categoria', icon: 'etiqueta', budget: 0 }
export const categoryOf = (data: Finance, id: string) => data.categories.find((c) => c.id === id) ?? NO_CATEGORY

export const reached = (g: Goal) => g.saved >= g.target

export interface EntryFilter { search: string; type: 'all' | Entry['type']; category: string; status: 'all' | 'paid' | 'open' | 'card' }
export const NO_FILTER: EntryFilter = { search: '', type: 'all', category: 'all', status: 'all' }
