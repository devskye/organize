// Contas do Financeiro, sem banco nem Express. Valores em centavos (inteiros), dias em 'AAAA-MM-DD', meses em 'AAAA-MM'.
import type { ItemOf } from '../schemas/data.schema.ts'
import { addMonths, dateIn, dayOf, daysIn, monthIndex } from './dates.ts'

export type Entry = ItemOf<'lancamentos'>
export type Card = ItemOf<'cartoes'>
/** `fixed`: categoria padrão, em que só o limite muda */
export type Category = ItemOf<'categorias'> & { fixed?: boolean }
export interface Finance { entries: Entry[]; categories: Category[]; cards: Card[] }
/** Um lançamento dentro de um mês. `late`: fora do cartão, não pago e com o dia já passado */
export interface MonthEntry extends Entry { month: string; key: string; isPaid: boolean; late: boolean; part: string }

export const sum = (list: { amount: number }[]) => list.reduce((total, i) => total + i.amount, 0)
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

// ---------- lançamentos ----------
// `times`: 1 = uma vez, 0 = todo mês, n = parcelado em n vezes. `paid` guarda os meses já pagos.
export function inMonth(entries: Entry[], month: string, today = ''): MonthEntry[] {
  return entries.flatMap((e) => {
    const n = monthIndex(month) - monthIndex(e.date)
    if (n < 0 || (e.times > 0 && n >= e.times) || (e.end && month >= e.end)) return []
    const date = dateIn(month, dayOf(e.date)), isPaid = e.paid.includes(month)
    return [{
      ...e, month, key: `${e.id}:${month}`, date, isPaid,
      late: !isPaid && !e.cardId && date < today,
      part: e.times > 1 ? `${n + 1} de ${e.times}` : '',
    }]
  }).sort((a, b) => b.date.localeCompare(a.date))
}

// ---------- cartões ----------
// Mês em que vence a fatura de uma compra
export function invoiceMonth(card: Card, date: string) {
  const closes = dayOf(date) > card.close ? 1 : 0
  return addMonths(date.slice(0, 7), closes + (card.due <= card.close ? 1 : 0))
}
export const invoice = (entries: Entry[], card: Card, month: string, today = '') => {
  const own = entries.filter((e) => e.type === 'out' && e.cardId === card.id)
  return [0, -1, -2].flatMap((n) => inMonth(own, addMonths(month, n), today)).filter((e) => invoiceMonth(card, e.date) === month)
}
export const dueDate = (card: Card, month: string) => dateIn(month, card.due)

const NO_CATEGORY: Category = { id: '', type: 'out', name: 'Sem categoria', icon: 'etiqueta', budget: 0 }
const categoryOf = (data: Finance, id: string) => data.categories.find((c) => c.id === id) ?? NO_CATEGORY

/** Totais do mês */
export function summary(data: Finance, month: string) {
  const items = inMonth(data.entries, month)
  const ins = sum(items.filter((i) => i.type === 'in'))
  const outs = sum(items.filter((i) => i.type === 'out'))
  // a pagar: as saídas fora do cartão e a fatura de cada cartão que vence neste mês
  const bills = [...items.filter((i) => i.type === 'out' && !i.cardId), ...data.cards.flatMap((c) => invoice(data.entries, c, month))]
  const due = sum(bills.filter((i) => !i.isPaid))
  return { ins, outs, due, balance: ins - outs }
}

/** As contas não pagas do mês, da que vence primeiro para a última; as compras de um cartão contam como uma só, a fatura */
export function dues(data: Finance, month: string) {
  const loose = inMonth(data.entries, month).filter((i) => i.type === 'out' && !i.cardId && !i.isPaid).map(({ title, date, amount }) => ({ title, date, amount }))
  const bills = data.cards.map((c) => ({ title: `Fatura ${c.name}`, date: dueDate(c, month), amount: sum(invoice(data.entries, c, month).filter((i) => !i.isPaid)) }))
  return [...loose, ...bills.filter((b) => b.amount > 0)].sort((a, b) => a.date.localeCompare(b.date))
}
export const nextDue = (data: Finance, month: string) => dues(data, month)[0] ?? null

// ---------- categorias ----------
const FIXED: Category[] = [
  { id: 'assinaturas', type: 'out', icon: 'repetir', name: 'Assinaturas', budget: 0 },
  { id: 'alimentacao', type: 'out', icon: 'talheres', name: 'Alimentação', budget: 0 },
  { id: 'lazer', type: 'out', icon: 'controle', name: 'Lazer', budget: 0 },
  { id: 'moradia', type: 'out', icon: 'casa', name: 'Moradia', budget: 0 },
  { id: 'transporte', type: 'out', icon: 'carro', name: 'Transporte', budget: 0 },
  { id: 'saude', type: 'out', icon: 'saude', name: 'Saúde', budget: 0 },
  { id: 'salario', type: 'in', icon: 'trabalho', name: 'Salário', budget: 0 },
  { id: 'vendas', type: 'in', icon: 'sacola', name: 'Vendas', budget: 0 },
]

/** As padrão sempre existem, com o mesmo nome; da conta vem o limite e se ela está fora do quadro. Depois vêm as criadas. */
export const withFixed = (saved: Category[]): Category[] => [
  ...FIXED.map((c) => { const own = saved.find((s) => s.id === c.id); return { ...c, budget: own?.budget ?? 0, hidden: own?.hidden ?? false, fixed: true } }),
  ...saved.filter((s) => !FIXED.some((c) => c.id === s.id)),
]

/** Gasto em cada categoria que está no quadro, da que mais gastou para a que menos gastou. `percent` é do limite ou, sem limite, do total. */
export function spentByCategory(data: Finance, items: MonthEntry[]) {
  const outs = items.filter((i) => i.type === 'out'), total = Math.max(1, sum(outs))
  return [...data.categories.filter((c) => c.type === 'out'), NO_CATEGORY]
    .map((category) => {
      const spent = sum(outs.filter((i) => categoryOf(data, i.category).id === category.id))
      return { category, spent, percent: Math.min(100, (spent / (category.budget || total)) * 100), over: category.budget > 0 && spent > category.budget }
    })
    .filter(({ category, spent }) => (category.id ? !category.hidden : spent > 0))
    .sort((x, y) => y.spent - x.spent)
}

// ---------- gráfico ----------
/** Entradas e saídas de cada dia do mês */
export const dayTotals = (items: MonthEntry[], month: string) => Array.from({ length: daysIn(month) }, (_, n) => {
  const total = (type: Entry['type']) => sum(items.filter((i) => i.type === type && dayOf(i.date) === n + 1))
  return { day: n + 1, ins: total('in'), outs: total('out') }
})

/** Distância "redonda" entre as 3 linhas do gráfico, para o maior valor caber */
export function chartStep(biggest: number) {
  const third = Math.max(1000, biggest) / 3
  const power = 10 ** Math.floor(Math.log10(third))
  return [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= third)!
}

// ---------- busca ----------
export interface EntryFilter { search: string; type: 'all' | Entry['type']; category: string; status: 'all' | 'paid' | 'open' | 'card' }
const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() // sem acento nem maiúscula

export function filterEntries(data: Finance, items: MonthEntry[], { search, type, category, status }: EntryFilter) {
  const words = plain(search).split(/\s+/).filter(Boolean)
  return items.filter((i) => {
    if (type !== 'all' && i.type !== type) return false
    const own = categoryOf(data, i.category)
    if (category !== 'all' && own.id !== category) return false
    if (status === 'card' ? !i.cardId : status !== 'all' && i.isPaid !== (status === 'paid')) return false
    const text = plain([i.title, own.name, data.cards.find((c) => c.id === i.cardId)?.name, money.format(i.amount / 100)].join(' '))
    return words.every((w) => text.includes(w))
  })
}
