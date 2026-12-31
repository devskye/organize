// Tarefas: listas de opções e mudança de lugar.
import type { Move, Task, TaskStatus } from '../types'

export const PERIODS = ['Qualquer hora', 'Manhã', 'Tarde', 'Noite']
export const PRIORITIES = ['Baixa', 'Média', 'Alta']
export const STATUS: Record<TaskStatus, string> = { todo: 'Falta fazer', doing: 'Fazendo', done: 'Concluído' }
export const PROJECTS = ['Lançamento']

// Põe a tarefa em outro dia/período, antes da tarefa `before` (ou no fim)
export function moveTask(tasks: Task[], id: string, { date, period, before }: Move): Task[] {
  const task = tasks.find((t) => t.id === id)
  if (!task) return tasks
  const rest = tasks.filter((t) => t.id !== id)
  const at = before ? rest.findIndex((t) => t.id === before) : rest.length
  return rest.toSpliced(at, 0, { ...task, date, period: period ?? task.period })
}
