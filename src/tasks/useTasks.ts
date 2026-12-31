import { useLista } from '../api/context'
import { moveTask } from './rules'
import type { Move } from '../types'

export function useTasks() {
  const { list: tasks, edit, save, remove, patch } = useLista('tarefas')
  return {
    tasks, save, remove,
    toggle: (id: string) => patch(id, (t) => ({ ...t, status: t.status === 'done' ? 'todo' : 'done' })),
    /** marca ou desmarca um item do checklist */
    check: (id: string, item: string) => patch(id, (t) => ({ ...t, checklist: t.checklist.map((i) => (i.id === item ? { ...i, done: !i.done } : i)) })),
    move: (id: string, to: Move) => edit((all) => moveTask(all, id, to)),
  }
}
