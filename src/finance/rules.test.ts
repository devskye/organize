import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setPaid } from './rules.ts'
import type { Entry, MonthEntry } from '../types.ts'

test('pagar um mês não paga os outros, e dá para desfazer', () => {
  const rent: Entry[] = [{ id: 'aluguel', type: 'out', title: 'Aluguel', amount: 1000, date: '2026-01-10', category: '', cardId: '', times: 0, paid: ['2026-01'], end: '' }]
  const february = [{ ...rent[0], month: '2026-02' } as MonthEntry]
  const paid = setPaid(rent, february, true)
  assert.deepEqual(paid[0].paid, ['2026-01', '2026-02'])
  assert.deepEqual(setPaid(paid, february, false)[0].paid, ['2026-01'])
})
