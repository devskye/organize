// Agenda: compromissos, repetições e feriados.
import { addDays, dateIn, dayOf } from '../shared/dates.ts'
import type { AgendaEvent, Occurrence } from '../types'

// tipo: [rótulo, cor]
export const TYPES: Record<string, [name: string, color: string]> = {
  pessoal: ['Pessoal', 'var(--gold)'],
  trabalho: ['Trabalho', '#5f9c1c'],
  reuniao: ['Reunião', '#5b74ea'],
  data: ['Data importante', 'var(--red)'],
  saude: ['Saúde', '#0e9aae'],
  familia: ['Família', '#d9468f'],
  estudo: ['Estudo', '#d98a00'],
}
export const colorOf = (e: AgendaEvent) => (TYPES[e.type] ?? TYPES.pessoal)[1]
export const typeName = (e: Occurrence) => (e.holiday ? 'Feriado' : (TYPES[e.type] ?? TYPES.pessoal)[0])

export const REPEATS: [string, string][] = [['', 'Não repete'], ['semana', 'Toda semana'], ['mes', 'Todo mês'], ['ano', 'Todo ano']]

// domingo de Páscoa (cálculo gregoriano)
function easter(year: number) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114
  return `${year}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String((n % 31) + 1).padStart(2, '0')}`
}

// feriados nacionais e vésperas (só leitura)
const FIXED: Record<string, string> = {
  '01-01': 'Ano Novo', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência', '10-12': 'Nossa Senhora Aparecida',
  '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal',
}
const EVES: Record<string, string> = { '12-24': 'Véspera de Natal', '12-31': 'Véspera de Ano Novo' }
function special(date: string): Occurrence[] {
  const day = date.slice(5)
  const holiday = FIXED[day] ?? (addDays(date, 2) === easter(Number(date.slice(0, 4))) ? 'Sexta-feira Santa' : undefined)
  const title = holiday ?? EVES[day]
  return title ? [{ id: `fixo-${date}`, title, type: 'data', date, on: date, time: '', end: '', repeat: '', place: '', notes: '', fixed: true, holiday: !!holiday }] : []
}

// o compromisso cai neste dia? (dia 31 vira o último dia nos meses curtos)
function occurs(e: AgendaEvent, date: string) {
  if (date === e.date) return !e.skip?.includes(date)
  if (!e.repeat || date < e.date || (e.until && date > e.until) || e.skip?.includes(date)) return false
  if (e.repeat === 'semana') return ((Date.parse(date) - Date.parse(e.date)) / 86400000) % 7 === 0
  if (e.repeat === 'ano' && date.slice(5, 7) !== e.date.slice(5, 7)) return false
  return date === dateIn(date.slice(0, 7), dayOf(e.date))
}

// compromissos do dia, com o dia em `on`: os sem horário primeiro
export const eventsOn = (events: AgendaEvent[], date: string): Occurrence[] => [...special(date), ...events.filter((e) => occurs(e, date)).sort((a, b) => a.time.localeCompare(b.time))]
  .map((e) => ({ ...e, on: date }))

// os próximos `count` a partir de `from` (procura até um ano à frente)
export function upcoming(events: AgendaEvent[], from: string, count: number) {
  const found: Occurrence[] = []
  for (let n = 0; n <= 366 && found.length < count; n++) found.push(...eventsOn(events, addDays(from, n)))
  return found.slice(0, count)
}

// tira só um dia, ou esse dia e os seguintes, de um compromisso que se repete
export const skipDay = (e: AgendaEvent, date: string): AgendaEvent => ({ ...e, skip: [...(e.skip ?? []), date] })
export const endBefore = (e: AgendaEvent, date: string): AgendaEvent => ({ ...e, until: addDays(date, -1) })

export const timeText = (e: AgendaEvent) => (e.time ? (e.end ? `${e.time} às ${e.end}` : e.time) : 'Dia todo')
