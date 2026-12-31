import assert from 'node:assert/strict'
import { test } from 'node:test'
import { monthOf, search } from './rules.ts'
import type { Data, Entry, Task } from '../types.ts'

const task = (id: string, more: Partial<Task> = {}): Task => ({ id, title: id, notes: '', date: '2026-12-10', period: '', status: 'todo', priority: '', project: '', checklist: [], ...more })
const entry = (id: string, more: Partial<Entry> = {}): Entry => ({ id, type: 'out', title: id, amount: 3050, date: '2026-01-10', category: '', cardId: '', times: 1, paid: [], end: '', ...more })
const data: Data = {
  tarefas: [task('Feira', { status: 'done' }), task('Mercado', { checklist: [{ id: 'i', text: 'Pão de feira', done: false }] }), task('Feira de livros')],
  habitos: [], agenda: [{ id: 'e', title: 'Médico', date: '2026-12-30', type: 'saude', time: '09:00', end: '', repeat: '', place: 'Centro', notes: '' }],
  notas: [{ id: 'n', kind: 'p', title: '', text: 'Bolo de fubá\nleite e ovos', url: '', pinned: false, changed: '' }], pastas: [{ id: 'p', name: 'Receitas', icon: 'talheres', color: 'lilas' }],
  lancamentos: [entry('Farmácia')], categorias: [], cartoes: [], metas: [], preferencias: [],
}
const titles = (text: string) => search(data, text).flatMap(([, hits]) => hits.map((h) => h.title))

test('busca: sem acento, todas as palavras, título antes, feitas depois', () => {
  assert.deepEqual(titles('  '), [])
  assert.deepEqual(titles('FEIRA'), ['Feira de livros', 'Feira', 'Mercado'])
  assert.deepEqual(titles('medico centro'), ['Médico'])
  assert.deepEqual(titles('receitas ovos'), ['Bolo de fubá'])
  assert.deepEqual(titles('30,50'), ['Farmácia'])
  assert.deepEqual(titles('zzz'), [])
})

test('mês em que um lançamento abre', () => {
  assert.equal(monthOf(entry('a'), '2026-12'), '2026-01')
  assert.equal(monthOf(entry('a', { times: 0 }), '2026-12'), '2026-12')
  assert.equal(monthOf(entry('a', { times: 0, end: '2026-04' }), '2026-12'), '2026-03')
  assert.equal(monthOf(entry('a', { times: 3 }), '2026-12'), '2026-03')
  assert.equal(monthOf(entry('a', { times: 3 }), '2026-02'), '2026-02')
  assert.equal(monthOf(entry('a', { date: '2027-05-01' }), '2026-12'), '2027-05')
})
