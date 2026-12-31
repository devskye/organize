import { useLista } from '../api/context'
import { toggleDay } from './rules'

export function useHabits() {
  const { list: habits, save, remove, patch } = useLista('habitos')
  return { habits, save, remove, mark: (id: string, date: string) => patch(id, (h) => toggleDay(h, date)) }
}
