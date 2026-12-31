// Hábitos: dados e contas.
import { TODAY, WEEK, addDays, monthDays, weekdayOf } from '../shared/dates.ts'
import type { Habit } from '../types'

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6] // 0 = segunda
export const WORK_DAYS = [0, 1, 2, 3, 4]

export const ICONS = [
  ['livro', 'Livro'], ['treino', 'Treino'], ['idioma', 'Conversa'], ['agua', 'Água'],
  ['habitos', 'Coração'], ['tarde', 'Sol'], ['noite', 'Lua'], ['brilho', 'Brilho'],
]
// nome: [rótulo, fundo, cor do check]
export const COLORS: Record<string, [name: string, color: string, check: string]> = {
  lilas: ['Lilás', 'var(--gold)', 'var(--black)'],
  verde: ['Verde', 'var(--lime)', 'var(--black)'],
  laranja: ['Laranja', 'var(--b-morning)', 'var(--black)'],
  preto: ['Neutro', 'var(--fill)', 'var(--on-fill)'],
}
export const colorOf = (h: Habit) => (COLORS[h.color] ?? COLORS.lilas)[1]
export const checkOf = (h: Habit) => (COLORS[h.color] ?? COLORS.lilas)[2]

export const isDone = (h: Habit, date: string) => h.done.includes(date)
// o hábito vale nesse dia? (dias já marcados continuam valendo se você mudar a repetição)
export const applies = (h: Habit, date: string) => date >= h.start && (h.days.includes(weekdayOf(date)) || isDone(h, date))

export const toggleDay = (h: Habit, date: string): Habit => ({ ...h, done: isDone(h, date) ? h.done.filter((d) => d !== date) : [...h.done, date] })

// dias seguidos; hoje ainda não feito não zera a conta
export function streak(h: Habit) {
  let count = 0
  for (let d = isDone(h, TODAY) ? TODAY : addDays(TODAY, -1); d >= h.start; d = addDays(d, -1)) {
    if (!applies(h, d)) continue
    if (!isDone(h, d)) break
    count++
  }
  return count
}

export function todayCount(habits: Habit[]) {
  const list = habits.filter((h) => applies(h, TODAY))
  return { total: list.length, done: list.filter((h) => isDone(h, TODAY)).length }
}

export function monthStats(h: Habit, month: string) {
  const valid = monthDays(month).filter((d) => d <= TODAY && applies(h, d))
  const done = valid.filter((d) => isDone(h, d)).length
  return { valid: valid.length, done, pct: valid.length ? Math.round((done / valid.length) * 100) : 0 }
}
export function schedule(h: Habit) {
  const days = [...h.days].sort()
  const text = days.length === 7 ? 'Todos os dias'
    : days.join() === WORK_DAYS.join() ? 'Dias úteis'
      : days.join() === '5,6' ? 'Fim de semana'
        : days.map((d) => WEEK[d]).join(', ')
  return h.time ? `${text}, ${h.time}` : text
}
