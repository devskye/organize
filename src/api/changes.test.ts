import assert from 'node:assert/strict'
import { test } from 'node:test'
import { apply, diff } from './changes.ts'
import type { Data } from '../types.ts'

const list = (...ids: string[]) => ids.map((id) => ({ id }))
const some = (lists: Record<string, object[]>) => lists as unknown as Data // só as coleções que o teste usa

test('manda só o que mudou', () => {
  const base = some({ notas: list('a', 'b', 'c'), metas: list('m') })
  assert.deepEqual(diff(base, base), {})
  const data = some({ ...base, notas: [{ id: 'a', x: 1 }, { id: 'c' }, { id: 'd' }] })
  assert.deepEqual(diff(base, data), { notas: { save: [{ id: 'a', x: 1 }, { id: 'd' }], remove: ['b'] } })
  assert.deepEqual(apply(base, diff(base, data)), data)
})

test('ordem', () => {
  const base = some({ notas: list('a', 'b', 'c') }), data = some({ notas: list('c', 'new', 'a', 'b') })
  assert.deepEqual(diff(base, data)['notas'].order, ['c', 'new', 'a', 'b'])
  assert.deepEqual(apply(base, diff(base, data)), data)
})

test('não apaga o que outro aparelho criou', () => {
  const base = some({ notas: list('a') })
  const mine = diff(base, some({ notas: list('a', 'meu') }))
  assert.deepEqual(apply(some({ notas: list('a', 'dele') }), mine).notas, list('a', 'dele', 'meu'))
})
