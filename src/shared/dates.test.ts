import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, addMonths, dateIn, dateLong, dateShort, dayName, mondayOf, monthCells, monthTitle, weekLabel } from './dates.ts'

test('dias e meses', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addMonths('2026-01', -1), '2025-12')
  assert.equal(addMonths('2026-12', 1), '2027-01')
  assert.equal(dateIn('2028-02', 31), '2028-02-29')
  assert.equal(mondayOf('2026-12-27'), '2026-12-21') // domingo fecha a semana
})

test('textos', () => {
  assert.equal(monthTitle('2026-03'), 'Março de 2026')
  assert.equal(dateShort('2026-12-05'), '5 de dez.')
  assert.equal(dateLong('2026-12-05'), '5 de dezembro')
  assert.equal(dayName('2026-12-29'), 'Terça')
  assert.equal(weekLabel('2026-12-07'), '7 a 13 de dezembro')
  assert.equal(weekLabel('2026-12-28'), '28 de dezembro a 3 de janeiro')
})

test('a grade do mês tem semanas inteiras, de segunda a domingo', () => {
  const cells = monthCells('2026-12')
  assert.equal(cells.length % 7, 0)
  assert.equal(cells[0], '2026-11-30')
  assert.equal(cells.at(-1), '2027-01-03')
})
