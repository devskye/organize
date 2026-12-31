// As contas do Financeiro, feitas pelo backend
import { call } from '../api/client'
import { useCalc } from '../api/useCalc'
import { TODAY } from '../shared/dates'
import type { Bill, BillDate, FinanceHome, FinanceMonth, Found } from '../types'
import type { EntryFilter } from './rules'

const url = (name: string, values: Record<string, string | number>) => `/financeiro/${name}?${new URLSearchParams(Object.entries(values).map(([k, v]) => [k, String(v)]))}`

/** `bill` é o mês das faturas mostradas na carteira */
export const useMonth = (month: string, bill: string) => useCalc<FinanceMonth>(url('mes', { mes: month, fatura: bill, hoje: TODAY }))
/** a fatura de um cartão, e o total de 4 meses a partir de `first` */
export const useBill = (cardId: string, month: string, first: string) => useCalc<Bill>(url('fatura', { cartao: cardId, mes: month, inicio: first, hoje: TODAY }))
export const useHomeFinance = (month: string) => useCalc<FinanceHome>(url('inicio', { mes: month }))
export const useSearch = (month: string, months: number, { search, type, category, status }: EntryFilter) =>
  useCalc<Found>(url('busca', { mes: month, meses: months, hoje: TODAY, busca: search, tipo: type, categoria: category, situacao: status }), search ? 150 : 0)

/** em que fatura cai uma compra feita nesse dia */
const billOf = (cardId: string, date: string) => url('vencimento', { cartao: cardId, data: date })
export const useBillOf = (cardId: string, date: string) => useCalc<BillDate>(cardId ? billOf(cardId, date) : null)
export const getBillOf = (cardId: string, date: string) => call<BillDate>('GET', billOf(cardId, date))
