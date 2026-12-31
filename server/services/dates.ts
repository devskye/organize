// Dias em 'AAAA-MM-DD', meses em 'AAAA-MM'
const two = (n: number) => String(n).padStart(2, '0')

export const dayOf = (d: string) => Number(d.slice(8))
export const monthIndex = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 // para contar meses entre duas datas
export const addMonths = (m: string, n: number) => `${Math.floor((monthIndex(m) + n) / 12)}-${two(((monthIndex(m) + n) % 12) + 1)}`
export const daysIn = (m: string) => new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0).getDate()
export const dateIn = (m: string, day: number) => `${m}-${two(Math.min(day, daysIn(m)))}` // dia 31 vira 30 ou 28 em mês curto
