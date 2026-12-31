// Busca do topo: procura em tudo que é da conta. Os dados já estão na tela, então não chama a API.
import { REPEATS, TYPES, timeText } from '../calendar/rules.ts'
import { schedule } from '../habits/rules.ts'
import { FIXED, titleOf } from '../notes/rules.ts'
import { addMonths, dateFull } from '../shared/dates.ts'
import { money } from '../shared/money.ts'
import { plain } from '../shared/text.ts'
import type { AgendaEvent, Card, Data, Entry, Goal, Habit, Note, Task } from '../types.ts'

/** O que foi achado, com o item inteiro para abrir */
export type Hit = { title: string; detail: string; icon: string } & (
  | { kind: 'task'; item: Task } | { kind: 'habit'; item: Habit } | { kind: 'event'; item: AgendaEvent } | { kind: 'note'; item: Note }
  | { kind: 'entry'; item: Entry } | { kind: 'card'; item: Card } | { kind: 'goal'; item: Goal }
)
/** `more`: o que também é procurado, mas não aparece na linha */
type Row = Hit & { more?: string }

const join = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' · ')
const newest = (a: { date: string | null }, b: { date: string | null }) => (b.date ?? '').localeCompare(a.date ?? '')

function groups(data: Data): [name: string, rows: Row[]][] {
  const category = (id: string) => data.categorias.find((c) => c.id === id)
  const folders = [...FIXED, ...data.pastas]
  return [
    ['Tarefas', [...data.tarefas].sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done') || newest(a, b)).map((item) => ({
      kind: 'task', item, icon: 'tarefas', title: item.title,
      detail: join(item.date ? dateFull(item.date) : 'Sem dia', item.project, item.status === 'done' && 'Feita'),
      more: join(item.notes, ...item.checklist.map((i) => i.text)),
    }))],
    ['Hábitos', data.habitos.map((item) => ({ kind: 'habit', item, icon: item.icon, title: item.name, detail: schedule(item) }))],
    ['Agenda', [...data.agenda].sort(newest).map((item) => ({
      kind: 'event', item, icon: 'agenda', title: item.title,
      detail: join(dateFull(item.date), timeText(item), item.repeat && REPEATS.find(([id]) => id === item.repeat)?.[1], item.place),
      more: join(item.notes, TYPES[item.type]?.[0]),
    }))],
    ['Segundo cérebro', [...data.notas].sort((a, b) => b.changed.localeCompare(a.changed)).map((item) => {
      const folder = folders.find((f) => f.id === item.kind) ?? FIXED[0]
      return { kind: 'note', item, icon: folder.icon, title: titleOf(item), detail: folder.name, more: join(item.text, item.url) }
    })],
    ['Lançamentos', [...data.lancamentos].sort(newest).map((item) => ({
      kind: 'entry', item, icon: category(item.category)?.icon ?? 'etiqueta', title: item.title,
      detail: join(`${item.type === 'out' ? '-' : '+'} ${money(item.amount)}`, dateFull(item.date), category(item.category)?.name, data.cartoes.find((c) => c.id === item.cardId)?.name),
    }))],
    ['Cartões', data.cartoes.map((item) => ({ kind: 'card', item, icon: 'financeiro', title: item.name, detail: join(item.tag, `Vence dia ${item.due}`) }))],
    ['Metas', data.metas.map((item) => ({ kind: 'goal', item, icon: item.icon, title: item.name, detail: `${money(item.saved)} de ${money(item.target)}` }))],
  ]
}

/** Precisa ter todas as palavras, em qualquer ordem. Em cada grupo, quem tem no título vem antes. */
export function search(data: Data, text: string): [name: string, hits: Hit[]][] {
  const words = plain(text).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const inTitle = (r: Row) => words.every((w) => plain(r.title).includes(w))
  return groups(data)
    .map(([name, rows]): [string, Row[]] => {
      const found = rows.filter((r) => { const all = plain(join(r.title, r.detail, r.more)); return words.every((w) => all.includes(w)) })
      return [name, [...found.filter(inTitle), ...found.filter((r) => !inTitle(r))]]
    })
    .filter(([, rows]) => rows.length)
}

/** O mês em que abrir um lançamento: o atual ou, se ele não existe nesse mês, o mais perto */
export function monthOf(entry: Entry, now: string) {
  const first = entry.date.slice(0, 7)
  const last = entry.times ? addMonths(first, entry.times - 1) : entry.end ? addMonths(entry.end, -1) : now
  return now < first || last < first ? first : now > last ? last : now
}
