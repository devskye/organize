import MonthGrid from '../components/MonthGrid'
import type { Task } from '../types'
import type { Drag, StartDrag } from '../components/useCardDrag'

const TONE: Record<string, string> = { Manhã: 'var(--morning)', Tarde: 'var(--sun)', Noite: 'var(--moon)' }
const ORDER = ['Qualquer hora', 'Manhã', 'Tarde', 'Noite']

interface Props {
  month: string; tasks: Task[]; drag: Drag | null; startDrag: StartDrag
  onNew: (start: Partial<Task>) => void; onEdit: (task: Task) => void; onDay: (date: string) => void
}

// Mês com as tarefas em cada dia. Arrastar muda a data; o número abre o dia na semana.
export default function TaskMonth({ month, tasks, drag, startDrag, onNew, onEdit, onDay }: Props) {
  const itemsOf = (date: string) => tasks.filter((t) => t.date === date)
    .sort((a, b) => ORDER.indexOf(a.period) - ORDER.indexOf(b.period))
    .map((t) => ({ key: t.id, id: t.id, title: t.title, color: TONE[t.period] ?? 'var(--ink-faint)', done: t.status === 'done', task: t }))
  return (
    <MonthGrid {...{ month, itemsOf, drag, startDrag, onDay }} noun={['tarefa', 'tarefas']} addLabel="Nova tarefa" dayHint="Ver este dia na semana"
      onAdd={(date) => onNew({ date })} onOpen={(i) => onEdit(i.task)} />
  )
}
