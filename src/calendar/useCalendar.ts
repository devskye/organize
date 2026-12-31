import { useLista } from '../api/context'
import { endBefore, skipDay } from './rules'

export function useCalendar() {
  const { list: events, save, remove, patch } = useLista('agenda')
  return {
    events, save, remove,
    move: (id: string, date: string) => patch(id, (e) => ({ ...e, date })),
    /** tira só um dia de um compromisso que se repete */
    skip: (id: string, date: string) => patch(id, (e) => skipDay(e, date)),
    /** tira esse dia e os seguintes; a partir do primeiro dia, tira tudo */
    end: (id: string, date: string) => (events.find((e) => e.id === id)?.date === date ? remove(id) : patch(id, (e) => endBefore(e, date))),
  }
}
