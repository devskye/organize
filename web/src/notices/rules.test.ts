import assert from 'node:assert/strict'
import { test } from 'node:test'
import { noticesOf } from './rules.ts'
import type { AgendaEvent, Habit, Task } from '../types'

const today = '2026-08-12' // quarta, sem feriado por perto
const task = (id: string, date: string | null, status = 'todo') => ({ id, title: id, date, status, period: 'Tarde' }) as Task
const habit = (id: string, days: number[], done: string[] = []) => ({ id, name: id, days, done, start: '2026-01-01' }) as Habit
const event = (id: string, date: string) => ({ id, title: id, date, time: '09:00', repeat: '' }) as AgendaEvent

test('avisos: só o que pede atenção, com os atrasados primeiro', () => {
  const list = noticesOf({
    tasks: [task('hoje', today), task('feita', today, 'done'), task('velha', '2026-08-10'), task('futura', '2026-08-13'), task('sem dia', null)],
    habits: [habit('ler', [2]), habit('correr', [0]), habit('agua', [2], [today])],
    events: [event('dentista', '2026-08-13'), event('longe', '2026-08-20')],
    bills: [{ title: 'Luz', date: '2026-08-11', amount: 100 }, { title: 'Internet', date: '2026-08-15', amount: 100 }, { title: 'Aluguel', date: '2026-08-16', amount: 100 }],
  }, today)
  assert.deepEqual(list.map((n) => n.title), ['Luz', 'velha', 'Internet', 'dentista', 'hoje', 'ler'])
  assert.deepEqual(list.map((n) => n.late), [true, true, false, false, false, false])
  assert.match(list[0].text, /^Venceu ontem/)
})
test('avisos: nada pendente, lista vazia', () => {
  assert.deepEqual(noticesOf({ tasks: [], habits: [], events: [], bills: [] }, today), [])
})
