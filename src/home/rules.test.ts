import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countdown, greeting, nearDay } from './rules.ts'

test('saudação muda com a hora', () => {
  assert.deepEqual([4, 5, 11, 12, 17, 18].map(greeting), ['boa noite', 'bom dia', 'bom dia', 'boa tarde', 'boa tarde', 'boa noite'])
})
test('contagem até a data, passando pela virada do ano', () => {
  assert.equal(countdown('2026-12-30', '2026-12-30'), 'Hoje')
  assert.equal(countdown('2026-12-31', '2027-01-01'), 'Amanhã')
  assert.equal(countdown('2026-12-30', '2027-01-02'), 'Faltam 3 dias')
})
test('dia perto de hoje vira palavra', () => {
  assert.deepEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-08'].map((d) => nearDay('2026-12-31', d)), ['Ontem', 'Hoje', 'Amanhã', '8 de jan.'])
})
