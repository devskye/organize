import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createApp } from './app.ts'
import { createPrisma } from './database/prisma.ts'
import { dataRepository } from './repositories/data.repository.ts'

// banco vazio em uma pasta temporária, criado com as mesmas migrations do app
const folder = mkdtempSync(join(tmpdir(), 'organize-'))
const file = join(folder, 'teste.db')
const migrations = new URL('../prisma/migrations/', import.meta.url)
const empty = new DatabaseSync(file)
for (const name of readdirSync(migrations).filter((n) => !n.includes('.')).sort()) empty.exec(readFileSync(new URL(`${name}/migration.sql`, migrations), 'utf8'))
empty.close()

const prisma = createPrisma(`file:${file}`)
const server = createApp(prisma).listen(0)
after(async () => {
  server.close()
  await prisma.$disconnect()
  rmSync(folder, { recursive: true })
})
await new Promise((ok) => server.once('listening', ok))
const url = `http://localhost:${(server.address() as AddressInfo).port}/api`

// um "navegador": guarda o próprio cookie
function browser() {
  let cookie = ''
  return async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
    const res = await fetch(url + path, { method, headers: { cookie, ...(body ? { 'content-type': 'application/json' } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined })
    const set = res.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]
    return { status: res.status, set, body: await res.json() }
  }
}
const note = (id: string, more = {}) => ({ id, kind: 'nota', title: id, text: '', url: '', pinned: false, changed: '2026-12-28', ...more })

test('criar conta, sair e entrar', async () => {
  const web = browser()
  assert.equal((await web('GET', '/me')).body.user, null)
  assert.equal((await web('GET', '/dados')).status, 401)
  assert.equal((await web('POST', '/criar', { name: 'Bia', email: 'bia@teste.com', password: 'curta' })).status, 400)
  const made = await web('POST', '/criar', { name: 'Bia', email: 'Bia@Teste.com', password: 'segredo-123' })
  assert.equal(made.status, 201)
  assert.deepEqual(made.body, { user: { name: 'Bia', email: 'bia@teste.com' } })
  assert.match(made.set!, /HttpOnly/); assert.match(made.set!, /SameSite=Strict/)
  assert.equal((await browser()('POST', '/criar', { name: 'X', email: 'bia@teste.com', password: 'segredo-123' })).status, 409)
  await web('POST', '/sair', {})
  assert.equal((await web('GET', '/dados')).status, 401)
  assert.equal((await web('POST', '/entrar', { email: 'bia@teste.com', password: 'errada-123' })).status, 401)
  assert.equal((await web('POST', '/entrar', { email: 'bia@teste.com', password: 'segredo-123' })).status, 200)
})

test('salvar, reordenar e excluir; cada conta só vê o que é dela', async () => {
  const web = browser(), other = browser()
  await web('POST', '/criar', { name: 'Caio', email: 'caio@teste.com', password: 'segredo-123' })
  await other('POST', '/criar', { name: 'Duda', email: 'duda@teste.com', password: 'segredo-123' })
  const send = (changes: object) => web('PATCH', '/dados', { email: 'caio@teste.com', changes })
  const ids = async (who = web) => (await who('GET', '/dados')).body.data.notas.map((n: { id: string }) => n.id)

  assert.equal((await send({ notas: { save: [note('a'), note('b'), note('c')] } })).status, 200)
  assert.deepEqual(await ids(), ['a', 'b', 'c'])
  await send({ notas: { save: [note('a', { title: 'novo' })], order: ['c', 'a', 'b'] } })
  assert.deepEqual(await ids(), ['c', 'a', 'b'])
  await send({ notas: { remove: ['c'], save: [note('d')] } })
  assert.deepEqual(await ids(), ['a', 'b', 'd'])

  await other('PATCH', '/dados', { email: 'duda@teste.com', changes: { notas: { remove: ['a'], save: [note('b')] } } })
  assert.deepEqual(await ids(), ['a', 'b', 'd'])
  assert.deepEqual(await ids(other), ['b'])
  assert.equal((await other('PATCH', '/dados', { email: 'caio@teste.com', changes: {} })).status, 401)
})

test('recusa dados errados sem gravar nada', async () => {
  const web = browser()
  await web('POST', '/criar', { name: 'Eva', email: 'eva@teste.com', password: 'segredo-123' })
  const send = (changes: object, headers = {}) => web('PATCH', '/dados', { email: 'eva@teste.com', changes }, headers)
  assert.equal((await send({ notas: { save: [note('ok'), note('x', { url: 'javascript:alert(1)' })] } })).status, 400)
  assert.equal((await send({ segredos: { save: [] } })).status, 400)
  assert.equal((await send({ notas: { save: [note('ok')] } }, { origin: 'https://outro.com' })).status, 403)
  assert.deepEqual((await web('GET', '/dados')).body.data.notas, [])
  assert.equal((await web('GET', '/nada')).status, 404)
})

test('trava depois de muitas senhas erradas', async () => {
  const web = browser()
  let status = 0
  for (let i = 0; i < 11; i++) status = (await web('POST', '/entrar', { email: 'ninguem@teste.com', password: 'x' })).status
  assert.equal(status, 429)
})

test('validação diz o que está errado', async () => {
  const web = browser()
  const error = async (path: string, body?: unknown) => { const { status, body: b } = await web('POST', path, body); return [status, b.error] }
  assert.deepEqual(await error('/criar', { email: 'a@b.com', password: 'segredo-123' }), [400, 'Escreva seu nome.'])
  assert.deepEqual(await error('/criar', { name: 'A', email: 'errado', password: 'segredo-123' }), [400, 'Esse e-mail não parece certo.'])
  assert.deepEqual(await error('/criar', { name: 'A', email: 'a@b.com', password: 'curta' }), [400, 'A senha precisa ter pelo menos 8 caracteres.'])
  assert.deepEqual(await error('/entrar', { email: 'a@b.com' }), [400, 'Escreva sua senha.'])
  await web('POST', '/criar', { name: 'Gil', email: 'gil@teste.com', password: 'segredo-123' })
  const bad = await web('PATCH', '/dados', { email: 'gil@teste.com', changes: { metas: { save: [{ id: 'm', name: 'Meta', icon: 'x', target: -1, saved: 0 }] } } })
  assert.deepEqual([bad.status, bad.body.error], [400, 'Formato inválido em metas.save.0.target.'])
})

test('entrar com outra conta em outra aba não mistura os dados', async () => {
  const web = browser() // as duas abas dividem o mesmo cookie
  await web('POST', '/criar', { name: 'Lia', email: 'lia@teste.com', password: 'segredo-123' })
  await web('POST', '/criar', { name: 'Noa', email: 'noa@teste.com', password: 'segredo-123' }) // agora o login é o da Noa
  const late = await web('PATCH', '/dados', { email: 'lia@teste.com', changes: { notas: { save: [note('da-lia')] } } }) // a aba antiga tenta salvar
  assert.equal(late.status, 401)
  assert.deepEqual((await web('GET', '/dados')).body.data.notas, [])
})

test('muitos itens de uma vez, com ordem nova e item repetido', async () => {
  const web = browser()
  await web('POST', '/criar', { name: 'Rui', email: 'rui@teste.com', password: 'segredo-123' })
  const ids = Array.from({ length: 1500 }, (_, i) => `n${i}`)
  const send = (notas: object) => web('PATCH', '/dados', { email: 'rui@teste.com', changes: { notas } })
  assert.equal((await send({ save: [...ids.map((id) => note(id)), note('n0', { title: 'último vale' })] })).status, 200)
  const back = ids.toReversed()
  assert.equal((await send({ order: back })).status, 200)
  const saved = (await web('GET', '/dados')).body.data.notas
  assert.deepEqual(saved.map((n: { id: string }) => n.id), back)
  assert.equal(saved.at(-1).title, 'último vale')
})

test('preferências ficam na conta', async () => {
  const web = browser()
  await web('POST', '/criar', { name: 'Isa', email: 'isa@teste.com', password: 'segredo-123' })
  const send = (...save: object[]) => web('PATCH', '/dados', { email: 'isa@teste.com', changes: { preferencias: { save } } })
  const prefs = [{ id: 'modo', value: 'escuro' }, { id: 'quadro', value: [{ id: 'hoje', x: 0, y: 0, w: 4, h: 2 }] }]
  assert.equal((await send(...prefs)).status, 200)
  assert.deepEqual((await web('GET', '/dados')).body.data.preferencias, prefs)
  assert.equal((await send({ id: 'quadro', value: [{ id: 'hoje', x: -1, y: 0, w: 4, h: 2 }] })).status, 400)
})

const full = {
  tarefas: [{ id: 't', title: 'Tarefa', notes: 'n', date: null, period: 'Tarde', status: 'doing', priority: 'Alta', project: '', leaf: true, checklist: [{ id: '2', text: 'b', done: true }, { id: '1', text: 'a', done: false }] }],
  habitos: [{ id: 'h', name: 'Ler', icon: 'livro', color: 'lilas', days: [0, 2, 6], time: '08:00', done: ['2026-12-01', '2026-12-03'], start: '2026-12-01' }],
  agenda: [{ id: 'e', title: 'Aula', date: '2026-12-02', type: 'estudo', time: '10:00', end: '11:00', repeat: 'semana', place: 'Sala', notes: '', until: '2027-01-01', skip: ['2026-12-09'] }],
  notas: [note('n', { kind: 'p', url: 'https://a.com', pinned: true })],
  pastas: [{ id: 'p', name: 'Pasta', icon: 'livro', color: 'verde', custom: true }],
  lancamentos: [{ id: 'l', type: 'out', title: 'TV', amount: 100000, date: '2026-12-05', category: 'lazer', cardId: 'c', times: 3, paid: ['2026-12', '2027-01'], end: '' }],
  categorias: [{ id: 'k', name: 'Pet', type: 'out', icon: 'pata', budget: 5000, hidden: true }],
  cartoes: [{ id: 'c', name: 'Nu', tag: 'pessoal', color: 'purple', close: 25, due: 2 }],
  metas: [{ id: 'm', name: 'Viagem', icon: 'mala', target: 500000, saved: 1000 }],
  preferencias: [{ id: 'modo', value: 'escuro' }],
}
const saveAll = (lists: Record<string, object[]>) => Object.fromEntries(Object.entries(lists).map(([name, save]) => [name, { save }]))

test('cada lista volta igual ao que foi gravado, e a mudança troca as partes', async () => {
  const web = browser()
  await web('POST', '/criar', { name: 'Ugo', email: 'ugo@teste.com', password: 'segredo-123' })
  const send = (changes: object) => web('PATCH', '/dados', { email: 'ugo@teste.com', changes })
  const all = async () => {
    const { data } = (await web('GET', '/dados')).body
    return { ...data, categorias: data.categorias.filter((c: { fixed?: boolean }) => !c.fixed) } // as padrão vêm sempre
  }
  assert.equal((await send(saveAll(full))).status, 200)
  assert.deepEqual(await all(), full)
  const task = { ...full.tarefas[0], checklist: [{ id: '3', text: 'c', done: false }] }, habit = { ...full.habitos[0], days: [], done: [] }
  assert.equal((await send(saveAll({ tarefas: [task], habitos: [habit] }))).status, 200)
  assert.deepEqual(await all(), { ...full, tarefas: [task], habitos: [habit] })
  assert.equal((await send(Object.fromEntries(Object.entries(full).map(([name, [{ id }]]) => [name, { remove: [id] }])))).status, 200)
  assert.ok(Object.values(await all()).every((list) => !(list as unknown[]).length))
})

test('excluir o cartão mantém as compras; cartão que não existe não derruba o lançamento', async () => {
  const web = browser()
  await web('POST', '/criar', { name: 'Val', email: 'val@teste.com', password: 'segredo-123' })
  const send = (changes: object) => web('PATCH', '/dados', { email: 'val@teste.com', changes })
  const cards = async () => (await web('GET', '/dados')).body.data.lancamentos.map((l: { cardId: string }) => l.cardId)
  await send(saveAll({ cartoes: full.cartoes, lancamentos: full.lancamentos }))
  assert.deepEqual(await cards(), ['c'])
  assert.equal((await send({ cartoes: { remove: ['c'] } })).status, 200)
  assert.deepEqual(await cards(), [''])
  assert.equal((await send(saveAll({ lancamentos: [{ ...full.lancamentos[0], id: 'x', cardId: 'sumiu' }] }))).status, 200)
  assert.deepEqual(await cards(), ['', ''])
})

test('a mudança do banco leva os dados que estavam em JSON', async () => {
  const old = new DatabaseSync(join(folder, 'antigo.db'))
  const run = (name: string) => old.exec(readFileSync(new URL(`${name}/migration.sql`, migrations), 'utf8'))
  run('0_init')
  old.exec("INSERT INTO users (id, name, email, salt, hash) VALUES (1, 'A', 'a@a.com', '', '')")
  const put = old.prepare('INSERT INTO items (user_id, collection, id, position, data) VALUES (1, ?, ?, ?, ?)')
  for (const [name, list] of Object.entries(full)) list.forEach((item, n) => put.run(name, item.id, n, JSON.stringify(item)))
  run('1_one_table_each')
  old.close()
  const db = createPrisma(`file:${join(folder, 'antigo.db')}`)
  try { assert.deepEqual(await dataRepository(db).findAll(1), full) } finally { await db.$disconnect() }
})

test('Financeiro: contas prontas, só da própria conta', async () => {
  const web = browser(), other = browser()
  await web('POST', '/criar', { name: 'Zeca', email: 'zeca@teste.com', password: 'segredo-123' })
  await other('POST', '/criar', { name: 'Yara', email: 'yara@teste.com', password: 'segredo-123' })
  const buy = (id: string, more: object) => ({ id, type: 'out', title: id, amount: 1000, date: '2026-12-10', category: '', cardId: '', times: 1, paid: [], end: '', ...more })
  await web('PATCH', '/dados', { email: 'zeca@teste.com', changes: saveAll({
    cartoes: full.cartoes,
    lancamentos: [buy('Luz', { category: 'moradia' }), buy('TV', { cardId: 'c', times: 2, amount: 7000 }), buy('Salário', { type: 'in', amount: 90000, paid: ['2026-12'] })],
  }) })
  const get = async (path: string, who = web) => { const { status, body } = await who('GET', `/financeiro/${path}`); return status === 200 ? body : [status, body.error] }

  const month = await get('mes?mes=2026-12&fatura=2027-01&hoje=2026-12-20')
  assert.deepEqual([month.ins, month.outs, month.due, month.balance, month.count], [90000, 8000, 1000, 82000, 3])
  assert.deepEqual(month.cards, [{ cardId: 'c', total: 7000, dueDate: '2027-01-02' }])
  assert.deepEqual(month.latest.filter((i: { late: boolean }) => i.late).map((i: { id: string }) => i.id), ['Luz'])
  const bill = await get('fatura?cartao=c&mes=2027-02&inicio=2027-01&hoje=2026-12-20')
  assert.deepEqual([bill.total, bill.unpaid, bill.items[0].part, bill.months.map((m: { total: number }) => m.total)], [7000, true, '2 de 2', [7000, 7000, 0, 0]])
  assert.deepEqual(await get('vencimento?cartao=c&data=2026-12-26'), { month: '2027-02', dueDate: '2027-02-02' })
  const found = await get('busca?mes=2027-01&meses=12&hoje=2026-12-20&busca=salario')
  assert.deepEqual([found.items.length, found.total], [1, 90000])
  assert.deepEqual((await get('inicio?mes=2026-12')).months.at(-1), { month: '2026-12', ins: 90000, outs: 8000 })

  assert.deepEqual(await get('fatura?cartao=c&mes=2027-02&inicio=2027-01&hoje=2026-12-20', other), [404, 'Esse cartão não existe mais.'])
  assert.equal((await get('mes?mes=2026-12&fatura=2027-01&hoje=2026-12-20', other)).count, 0)
  assert.deepEqual(await get('inicio?mes=2026-13'), [400, 'Mês inválido.'])
  assert.deepEqual(await get('inicio?mes=2026-12', browser()), [401, 'Entre na sua conta.'])
})

test('imagem da Início: salvar, mudar a parte que aparece, ler e voltar; cada conta só vê a sua', async () => {
  const web = browser(), other = browser(), email = 'iris@teste.com'
  assert.equal((await web('GET', '/imagens')).status, 401)
  const made = await web('POST', '/criar', { name: 'Iris', email, password: 'segredo-123' })
  await other('POST', '/criar', { name: 'Joca', email: 'joca@teste.com', password: 'segredo-123' })
  const bytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
  const put = (slot: string, body: object) => web('PUT', `/imagens/${slot}`, { email, position: 50, ...body })
  const read = (cookie: string) => fetch(`${url}/imagens/topo`, { headers: { cookie } })
  const cookie = made.set!.split(';')[0]

  assert.equal((await put('topo', {})).status, 404) // ainda não há imagem para mover
  assert.equal((await put('topo', { data: bytes.toString('base64') })).status, 200)
  assert.equal((await put('topo', { position: 100 })).status, 200)
  assert.equal((await web('GET', '/imagens')).body.topo.position, 100)
  const image = await read(cookie)
  assert.equal(image.headers.get('content-type'), 'image/png')
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), bytes)

  assert.equal((await put('topo', { data: Buffer.from('<svg onload="alert(1)"/>').toString('base64') })).status, 400)
  assert.equal((await put('outro', { data: bytes.toString('base64') })).status, 404)
  assert.equal((await put('topo', { email: 'joca@teste.com' })).status, 401)
  assert.deepEqual((await other('GET', '/imagens')).body, {})
  assert.equal((await other('GET', '/imagens/topo')).status, 404)

  await web('DELETE', '/imagens/topo', { email })
  assert.deepEqual((await web('GET', '/imagens')).body, {})
  assert.equal((await read(cookie)).status, 404)
})
