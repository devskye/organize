import { useLista } from '../api/context'
import { setPaid } from './rules'
import type { Finance, MonthEntry } from '../types'

export function useFinance() {
  const lancamentos = useLista('lancamentos')
  const categorias = useLista('categorias')
  const cartoes = useLista('cartoes')
  const metas = useLista('metas')
  const data: Finance = { entries: lancamentos.list, categories: categorias.list, cards: cartoes.list, goals: metas.list }
  return {
    data,
    saveEntry: lancamentos.save, removeEntry: lancamentos.remove,
    /** encerra um lançamento que se repete a partir do mês `end` */
    endEntry: (id: string, end: string) => lancamentos.patch(id, (e) => ({ ...e, end })),
    pay: (items: MonthEntry[], paid: boolean) => lancamentos.edit((all) => setPaid(all, items, paid)),
    saveCategory: categorias.save,
    saveCard: cartoes.save,
    /** as compras do cartão continuam nos lançamentos */
    removeCard: (id: string) => {
      cartoes.remove(id)
      lancamentos.edit((all) => all.map((e) => (e.cardId === id ? { ...e, cardId: '' } : e)))
    },
    saveGoal: metas.save, removeGoal: metas.remove,
  }
}
