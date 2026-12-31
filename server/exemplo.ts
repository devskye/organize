// Dados de exemplo do Financeiro. Colocar: node server/exemplo.ts   Apagar: node server/exemplo.ts apagar
// Tudo o que ele cria tem o id começando com "exemplo-"; o "apagar" só tira esses itens.
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createPrisma } from './database/prisma.ts'
import { dataRepository } from './repositories/data.repository.ts'
import { DataChanges, type ItemOf } from './schemas/data.schema.ts'
import { addMonths } from './services/dates.ts'

const prisma = createPrisma(`file:${process.env.ORGANIZE_FLORESTA_DB ?? join(homedir(), '.organize-floresta', 'floresta.db')}`)
const data = dataRepository(prisma)
const P = 'exemplo-'
const users = await prisma.user.findMany()
if (users.length !== 1) throw new Error('Este script é só para quando há uma única conta.')
const [user] = users

if (process.argv[2] === 'apagar') {
  const all = await data.findAll(user.id)
  const mine = (list: { id: string }[]) => ({ save: [], remove: list.map((i) => i.id).filter((id) => id.startsWith(P)) })
  await data.applyChanges(user.id, { lancamentos: mine(all.lancamentos), metas: mine(all.metas) })
  await data.applyChanges(user.id, { cartoes: mine(all.cartoes) })
  console.log('Exemplos apagados.')
} else {
  const now = new Date().toLocaleDateString('sv').slice(0, 7)
  const months = [-5, -4, -3, -2, -1, 0].map((n) => addMonths(now, n)), before = months.slice(0, -1)
  let n = 0
  const entry = (title: string, reais: number, date: string, category: string, more: Partial<ItemOf<'lancamentos'>> = {}): ItemOf<'lancamentos'> =>
    ({ id: `${P}${++n}`, type: 'out', title, amount: Math.round(reais * 100), date, category, cardId: '', times: 1, paid: [date.slice(0, 7)], end: '', ...more })
  const every = (day: string) => `${months[0]}-${day}`
  const card = `${P}cartao`
  const each = (title: string, day: string, category: string, values: number[], more = {}) => values.map((v, i) => entry(title, v, `${months[i]}-${day}`, category, more))
  const lancamentos = [
    entry('Salário', 3800, every('05'), 'salario', { type: 'in', times: 0, paid: months }),
    entry('Freela de site', 450, `${months[1]}-18`, 'vendas', { type: 'in' }),
    entry('Freela de site', 900, `${months[3]}-12`, 'vendas', { type: 'in' }),
    entry('Freela de logo', 650, `${months[5]}-16`, 'vendas', { type: 'in' }),
    entry('Aluguel', 1100, every('10'), 'moradia', { times: 0, paid: months }),
    entry('Internet', 99.9, every('20'), 'assinaturas', { times: 0, paid: months }),
    entry('Academia', 89.9, every('31'), 'saude', { times: 0, paid: before }),
    ...each('Conta de luz', '28', 'moradia', [142.3, 138.75, 151.2, 167.9, 181.45, 196.6]).map((e, i) => (i === 5 ? { ...e, paid: [] } : e)),
    ...each('Mercado', '08', 'alimentacao', [612.4, 655.1, 587.35, 701.8, 668.2, 748.9]),
    ...each('Ônibus e aplicativo', '15', 'transporte', [148, 162.5, 139.9, 171, 158.4, 176.3]),
    ...each('Lanche com amigos', '21', 'lazer', [84.5, 120, 65.9, 98.7, 132, 145.8], { cardId: card }),
    entry('Streaming', 39.9, every('12'), 'assinaturas', { times: 0, cardId: card, paid: before }),
    entry('Tênis', 149.9, `${months[4]}-14`, '', { times: 3, cardId: card, paid: [months[4]] }),
    entry('Farmácia', 64.3, `${months[5]}-11`, 'saude'),
    entry('Presentes', 230, `${months[5]}-19`, '', { cardId: card, paid: [] }),
  ].map((e) => (e.cardId && e.date.startsWith(now) ? { ...e, paid: [] } : e))
  const { changes } = DataChanges.parse({ email: user.email, changes: {
    cartoes: { save: [{ id: card, name: 'Cartão Exemplo', tag: 'crédito', color: 'purple', close: 25, due: 5 }] },
    lancamentos: { save: lancamentos },
    metas: { save: [
      { id: `${P}meta-1`, name: 'Reserva de emergência', icon: 'reserva', target: 600000, saved: 252000 },
      { id: `${P}meta-2`, name: 'Notebook novo', icon: 'reserva', target: 450000, saved: 130000 },
    ] },
  } })
  await data.applyChanges(user.id, changes)
  console.log(`${lancamentos.length} lançamentos, 1 cartão e 2 metas.`)
}
await prisma.$disconnect()
