// O que as partes do Financeiro usam para abrir janelas e marcar pagamentos
import type { Card, Category, Entry, Goal, MonthEntry } from '../types'

/** Cada janela e o que ela edita */
export interface Forms { entry: Partial<Entry>; card: Partial<Card>; category: Partial<Category>; goal: Partial<Goal>; deposit: Goal }
export type Form = { [K in keyof Forms]: { kind: K; item: Forms[K] } }[keyof Forms]
export type Open = <K extends keyof Forms>(kind: K, item?: Forms[K]) => void
export type Pay = (items: MonthEntry[], paid: boolean) => void
export type Edit = (item: MonthEntry) => void
/** Cartão e mês da fatura abertos na carteira */
export interface OpenBill { cardId: string; month: string }
