// Início: textos e contas pequenas.
import { addDays, dateShort } from '../shared/dates.ts'

export const greeting = (hour: number) => (hour < 5 || hour >= 18 ? 'boa noite' : hour < 12 ? 'bom dia' : 'boa tarde')

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000)

/** "Hoje", "Amanhã" ou "Faltam 3 dias" */
export function countdown(today: string, date: string) {
  if (date === today) return 'Hoje'
  if (date === addDays(today, 1)) return 'Amanhã'
  return `Faltam ${daysBetween(today, date)} dias`
}

/** "Ontem", "Hoje", "Amanhã" ou "8 de jan." */
export const nearDay = (today: string, date: string) => ({ [-1]: 'Ontem', 0: 'Hoje', 1: 'Amanhã' })[daysBetween(today, date)] ?? dateShort(date)
