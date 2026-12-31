// O que cada parte do Financeiro precisa, já calculado
import { check } from '../errors.ts'
import type { FinanceRepository } from '../repositories/finance.repository.ts'
import type { QueryOf } from '../schemas/finance.schema.ts'
import { addMonths } from './dates.ts'
import {
  chartStep, dayTotals, dueDate, dues, filterEntries, inMonth, invoice, invoiceMonth, nextDue, spentByCategory, sum, summary, withFixed, type Finance,
} from './finance.rules.ts'

const LATEST = 4 // quantos lançamentos aparecem no quadro; o resto fica em "Ver todos"

export function financeService(repository: FinanceRepository) {
  const load = async (userId: number): Promise<Finance> => {
    const { entries, categories, cards } = await repository.find(userId)
    return { entries, cards, categories: withFixed(categories) }
  }
  const cardOf = (data: Finance, id: string) => {
    const card = data.cards.find((c) => c.id === id)
    check(card, 'Esse cartão não existe mais.', 404)
    return card
  }

  return {
    /** a tela do mês: totais, gráfico, últimos lançamentos, categorias e a fatura de cada cartão */
    month: async (userId: number, { mes, fatura, hoje }: QueryOf<'month'>) => {
      const data = await load(userId)
      const items = inMonth(data.entries, mes, hoje)
      const days = dayTotals(items, mes)
      const cards = data.cards.map((c) => ({ cardId: c.id, total: sum(invoice(data.entries, c, fatura)), dueDate: dueDate(c, fatura) }))
      return {
        ...summary(data, mes),
        count: items.length, latest: items.slice(0, LATEST),
        days, step: chartStep(Math.max(...days.flatMap((d) => [d.ins, d.outs]))),
        categories: spentByCategory(data, items),
        cards, cardsTotal: cards.reduce((total, c) => total + c.total, 0),
      }
    },

    /** a fatura de um cartão e o total de 4 meses, a partir de `inicio` */
    bill: async (userId: number, { cartao, mes, inicio, hoje }: QueryOf<'bill'>) => {
      const data = await load(userId)
      const card = cardOf(data, cartao)
      const items = invoice(data.entries, card, mes, hoje)
      return {
        items, total: sum(items), dueDate: dueDate(card, mes), unpaid: items.some((i) => !i.isPaid),
        months: [0, 1, 2, 3].map((n) => addMonths(inicio, n)).map((month) => ({ month, total: sum(invoice(data.entries, card, month)) })),
      }
    },

    /** em que fatura cai uma compra feita nesse dia */
    billOf: async (userId: number, { cartao, data: day }: QueryOf<'billOf'>) => {
      const card = cardOf(await load(userId), cartao)
      const month = invoiceMonth(card, day)
      return { month, dueDate: dueDate(card, month) }
    },

    /** busca nos lançamentos de um mês ou, com `meses`, também nos anteriores */
    search: async (userId: number, { mes, meses, hoje, busca, tipo, categoria, situacao }: QueryOf<'search'>) => {
      const data = await load(userId)
      const items = Array.from({ length: meses }, (_, n) => inMonth(data.entries, addMonths(mes, -n), hoje)).flat()
      const found = filterEntries(data, items, { search: busca, type: tipo, category: categoria, status: situacao })
      return { items: found, total: sum(found.filter((i) => i.type === 'in')) - sum(found.filter((i) => i.type === 'out')) }
    },

    /** o que a Início mostra: totais do mês, a próxima conta e as entradas e saídas dos últimos 6 meses */
    home: async (userId: number, { mes }: QueryOf<'home'>) => {
      const data = await load(userId)
      const months = [-5, -4, -3, -2, -1, 0].map((n) => addMonths(mes, n))
      return { ...summary(data, mes), next: nextDue(data, mes), bills: dues(data, mes), months: months.map((month) => { const { ins, outs } = summary(data, month); return { month, ins, outs } }) }
    },
  }
}
export type FinanceService = ReturnType<typeof financeService>
