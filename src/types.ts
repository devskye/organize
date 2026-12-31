// Formatos dos dados. Dias em 'AAAA-MM-DD', meses em 'AAAA-MM', dinheiro em centavos.
export interface Item { id: string }

export type TaskStatus = 'todo' | 'doing' | 'done'
export interface CheckItem extends Item { text: string; done: boolean }
export interface Task extends Item {
  title: string; notes: string; date: string | null; period: string; status: TaskStatus; priority: string; project: string
  checklist: CheckItem[]; leaf?: boolean
}
/** Onde uma tarefa foi solta; `period` nulo mantém o que ela já tinha */
export interface Move { date: string | null; period: string | null; before: string | null }

export interface Habit extends Item { name: string; icon: string; color: string; days: number[]; time: string; done: string[]; start: string }

export interface AgendaEvent extends Item {
  title: string; date: string; type: string; time: string; end: string; repeat: string; place: string; notes: string
  skip?: string[]; until?: string
}
/** Um compromisso em um dia: `on` é o dia; `fixed` são feriados e vésperas */
export interface Occurrence extends AgendaEvent { on: string; fixed?: boolean; holiday?: boolean }

export interface Note extends Item { kind: string; title: string; text: string; url: string; pinned: boolean; changed: string }
export interface Folder extends Item { name: string; icon: string; color: string; custom?: true }

export type Flow = 'in' | 'out'
export interface Entry extends Item {
  type: Flow; title: string; amount: number; date: string; category: string; cardId: string; times: number; paid: string[]; end: string
}
/** Um lançamento dentro de um mês */
export interface MonthEntry extends Entry { month: string; key: string; isPaid: boolean; late: boolean; part: string }
/** `hidden`: fora do quadro Gastos por categoria, mas ainda disponível ao lançar. `fixed`: padrão, só o limite muda */
export interface Category extends Item { name: string; type: Flow; icon: string; budget: number; hidden?: boolean; fixed?: boolean }
export interface Card extends Item { name: string; tag: string; color: string; close: number; due: number }
export interface Goal extends Item { name: string; icon: string; target: number; saved: number }
export interface Finance { entries: Entry[]; categories: Category[]; cards: Card[]; goals: Goal[] }

// Contas do Financeiro, prontas do backend
interface Totals { ins: number; outs: number; due: number; balance: number }
export interface FinanceMonth extends Totals {
  count: number; latest: MonthEntry[]
  days: { day: number; ins: number; outs: number }[]; step: number
  categories: { category: Category; spent: number; percent: number; over: boolean }[]
  cards: { cardId: string; total: number; dueDate: string }[]; cardsTotal: number
}
export interface Due { title: string; date: string; amount: number }
export interface FinanceHome extends Totals {
  months: { month: string; ins: number; outs: number }[]
  /** a conta não paga que vence primeiro */
  next: Due | null
  /** todas as contas não pagas do mês, da que vence primeiro para a última */
  bills: Due[]
}
export interface Bill { items: MonthEntry[]; total: number; dueDate: string; unpaid: boolean; months: { month: string; total: number }[] }
export interface BillDate { month: string; dueDate: string }
export interface Found { items: MonthEntry[]; total: number }

/** Escolha da pessoa: tema, visão de uma tela ou posição dos quadros da Início */
export interface Preference extends Item { value: string | Place[] }
export interface Place { id: string; x: number; y: number; w: number; h: number }

/** Tudo da conta, com os nomes que a API usa */
export interface Data {
  tarefas: Task[]; habitos: Habit[]; agenda: AgendaEvent[]; notas: Note[]; pastas: Folder[]
  lancamentos: Entry[]; categorias: Category[]; cartoes: Card[]; metas: Goal[]; preferencias: Preference[]
}
/** O que mudou em cada coleção */
export type Changes = Record<string, { save: Item[]; remove: string[]; order?: string[] }>

export interface User { name: string; email: string }
export interface Session { user: User | null }

export type Page = 'inicio' | 'tarefas' | 'habitos' | 'cerebro' | 'financeiro' | 'agenda'
/** Quantos foram feitos de um total */
export interface Count { done: number; total: number }
export type Options<T = string> = readonly (readonly [value: T, text: string])[]
/** O que uma janela edita: sem `id` ainda é novo */
export type Draft<T extends Item> = Omit<T, 'id'> & { id?: string }
/** Muda um valor direto ou a partir do anterior */
export type Update<T> = T | ((value: T) => T)
export type Setter<T> = (next: Update<T>) => void
