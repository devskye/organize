// Avisos do sininho: o que pede atenção hoje. Nada é guardado; resolveu, o aviso some.
import { eventsOn } from '../calendar/rules.ts'
import { applies, isDone } from '../habits/rules.ts'
import { nearDay } from '../home/rules.ts'
import { addDays } from '../shared/dates.ts'
import { money } from '../shared/money.ts'
import type { AgendaEvent, Due, Habit, Page, Task } from '../types'

export interface Notice { id: string; page: Page; title: string; text: string; late: boolean }
interface Source { tasks: Task[]; habits: Habit[]; events: AgendaEvent[]; bills: Due[] }

const BILL_DAYS = 3 // avisa a conta que vence até daqui a 3 dias

/** Os atrasados primeiro; depois contas, compromissos (hoje e amanhã), tarefas e hábitos de hoje */
export function noticesOf({ tasks, habits, events, bills }: Source, today: string): Notice[] {
  const soon = addDays(today, BILL_DAYS)
  const list: Notice[] = [
    ...bills.filter((b) => b.date <= soon).map((b, i) => ({
      id: `conta-${i}`, page: 'financeiro' as const, title: b.title, late: b.date < today,
      text: `${b.date < today ? 'Venceu' : 'Vence'} ${nearDay(today, b.date).toLowerCase()}, ${money(b.amount)}`,
    })),
    ...[today, addDays(today, 1)].flatMap((day) => eventsOn(events, day)).map((e) => ({
      id: `agenda-${e.id}-${e.on}`, page: 'agenda' as const, title: e.title, late: false,
      text: nearDay(today, e.on) + (e.time ? `, ${e.time}` : ''),
    })),
    ...tasks.filter((t) => t.status !== 'done' && t.date && t.date <= today).map((t) => ({
      id: `tarefa-${t.id}`, page: 'tarefas' as const, title: t.title, late: t.date! < today,
      text: t.date! < today ? `Atrasada, era para ${nearDay(today, t.date!).toLowerCase()}` : `Hoje, ${t.period.toLowerCase()}`,
    })),
    ...habits.filter((h) => applies(h, today) && !isDone(h, today)).map((h) => ({
      id: `habito-${h.id}`, page: 'habitos' as const, title: h.name, late: false, text: 'Falta marcar hoje',
    })),
  ]
  return list.sort((a, b) => Number(b.late) - Number(a.late))
}
