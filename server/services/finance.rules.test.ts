import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  chartStep, dayTotals, filterEntries, inMonth, invoice, invoiceMonth, nextDue, spentByCategory, summary, withFixed, type Card, type Entry, type Finance,
} from './finance.rules.ts'

const entry = (id: string, more: Partial<Entry> = {}): Entry => ({ id, type: 'out', title: id, amount: 1000, date: '2026-01-10', category: '', cardId: '', times: 1, paid: [], end: '', ...more })
const card: Card = { id: 'nu', name: 'Nubank', tag: '', color: 'purple', close: 25, due: 2 }
const finance = (entries: Entry[], cards: Card[] = []): Finance => ({ entries, cards, categories: withFixed([]) })

test('lançamento único, parcelado e de todo mês', () => {
  const months = (e: Entry) => ['2025-12', '2026-01', '2026-02', '2026-03', '2026-04'].filter((m) => inMonth([e], m).length)
  assert.deepEqual(months(entry('a')), ['2026-01'])
  assert.deepEqual(months(entry('b', { times: 3 })), ['2026-01', '2026-02', '2026-03'])
  assert.deepEqual(months(entry('c', { times: 0 })), ['2026-01', '2026-02', '2026-03', '2026-04'])
  assert.deepEqual(months(entry('d', { times: 0, end: '2026-03' })), ['2026-01', '2026-02'])
  assert.equal(inMonth([entry('b', { times: 3 })], '2026-02')[0].part, '2 de 3')
})

test('dia 31 cai no último dia do mês curto', () => {
  assert.equal(inMonth([entry('a', { date: '2026-01-31', times: 0 })], '2026-02')[0].date, '2026-02-28')
})

test('compra depois do fechamento vai para a fatura seguinte', () => {
  assert.equal(invoiceMonth(card, '2026-01-25'), '2026-02') // fecha dia 25 e vence dia 2 do mês seguinte
  assert.equal(invoiceMonth(card, '2026-01-26'), '2026-03')
  assert.equal(invoiceMonth(card, '2026-12-26'), '2027-02')
  assert.equal(invoiceMonth({ ...card, close: 5, due: 15 }, '2026-01-05'), '2026-01')
})

test('fatura junta as compras do cartão e as parcelas', () => {
  const entries = [entry('tv', { cardId: 'nu', times: 2 }), entry('pizza', { cardId: 'nu', date: '2026-01-26' }), entry('pix')]
  assert.deepEqual(invoice(entries, card, '2026-02').map((i) => i.id), ['tv'])
  assert.deepEqual(invoice(entries, card, '2026-03').map((i) => i.id).sort(), ['pizza', 'tv'])
})

test('a pagar soma contas soltas e o que falta da fatura', () => {
  const data = finance([
    entry('luz', { date: '2026-02-05', amount: 5000 }), entry('agua', { date: '2026-02-05', amount: 3000, paid: ['2026-02'] }),
    entry('tv', { cardId: 'nu', amount: 7000 }), entry('salario', { type: 'in', date: '2026-02-01', amount: 100000 }),
  ], [card])
  const { ins, outs, due, balance } = summary(data, '2026-02')
  assert.deepEqual({ ins, outs, due, balance }, { ins: 100000, outs: 8000, due: 12000, balance: 92000 })
  const paid = { ...data, entries: data.entries.map((e) => (e.id === 'tv' ? { ...e, paid: ['2026-01'] } : e)) }
  assert.equal(summary(paid, '2026-02').due, 5000)
})

test('gasto por categoria', () => {
  const hidden = { id: 'lazer', type: 'out' as const, icon: 'controle', name: 'Outro nome', budget: 20000, hidden: true }
  const mine = { ...hidden, id: 'pet', name: 'Pet', hidden: false }
  const categories = withFixed([hidden, mine])
  assert.equal(categories.find((c) => c.id === 'lazer')!.name, 'Lazer') // a padrão mantém o nome
  assert.equal(categories.find((c) => c.id === 'lazer')!.budget, 20000)
  const data = { ...finance([entry('racao', { category: 'pet', amount: 9000 }), entry('cinema', { category: 'lazer' }), entry('solto')]), categories }
  const list = spentByCategory(data, inMonth(data.entries, '2026-01'))
  assert.deepEqual(list.filter((x) => x.spent).map((x) => [x.category.name, x.spent]), [['Pet', 9000], ['Sem categoria', 1000]])
  assert.ok(!list.some((x) => x.category.id === 'lazer')) // fora da lista
})

test('busca sem acento, por valor, categoria e situação', () => {
  const data = finance([
    entry('1', { title: 'Farmácia', amount: 3050, category: 'saude' }), entry('2', { title: 'Uber', cardId: 'nu' }), entry('3', { title: 'Salário', type: 'in', paid: ['2026-01'] }),
  ], [card])
  const found = (filter: object) => filterEntries(data, inMonth(data.entries, '2026-01'), { search: '', type: 'all', category: 'all', status: 'all', ...filter }).map((i) => i.id).sort()
  assert.deepEqual(found({}), ['1', '2', '3'])
  assert.deepEqual(found({ search: 'farmacia' }), ['1'])
  assert.deepEqual(found({ search: '30,50' }), ['1'])
  assert.deepEqual(found({ search: 'nubank' }), ['2'])
  assert.deepEqual(found({ category: '' }), ['2', '3'])
  assert.deepEqual(found({ status: 'card' }), ['2'])
  assert.deepEqual(found({ status: 'paid', type: 'out' }), [])
})

test('gráfico do mês', () => {
  const days = dayTotals(inMonth([entry('a'), entry('b', { type: 'in', amount: 500 })], '2026-02'), '2026-02')
  assert.equal(days.length, 28)
  assert.deepEqual(dayTotals(inMonth([entry('a'), entry('b', { type: 'in', amount: 500 })], '2026-01'), '2026-01')[9], { day: 10, ins: 500, outs: 1000 })
  assert.equal(chartStep(500000), 200000)
  assert.ok(chartStep(0) > 0)
})

test('atrasado: passou do dia, não foi pago e não é do cartão', () => {
  const late = (more: Partial<Entry>, today: string) => inMonth([entry('a', more)], '2026-01', today)[0].late
  assert.equal(late({}, '2026-01-11'), true)
  assert.equal(late({}, '2026-01-10'), false)
  assert.equal(late({ paid: ['2026-01'] }, '2026-01-11'), false)
  assert.equal(late({ cardId: 'nu' }, '2026-01-11'), false)
})

test('a próxima conta é a não paga que vence primeiro, e o cartão entra como fatura', () => {
  const list = [
    entry('luz', { date: '2026-02-10' }), entry('paga', { date: '2026-02-01', paid: ['2026-02'] }), entry('salario', { type: 'in', date: '2026-02-01' }),
    entry('mercado', { cardId: 'nu' }), entry('livro', { cardId: 'nu', date: '2026-01-12' }),
  ]
  assert.deepEqual(nextDue(finance(list, [card]), '2026-02'), { title: 'Fatura Nubank', date: '2026-02-02', amount: 2000 })
  assert.deepEqual(nextDue(finance(list), '2026-02'), { title: 'luz', date: '2026-02-10', amount: 1000 })
  assert.equal(nextDue(finance([]), '2026-02'), null)
})
