// Datas do app. Dias em 'AAAA-MM-DD', meses em 'AAAA-MM'; a semana começa na segunda.

// O dia de hoje, no horário do computador
const realToday = () => new Date().toLocaleDateString('sv')
export const TODAY = realToday()
export const THIS_MONTH = TODAY.slice(0, 7)

// Se o app ficar aberto até o dia seguinte, recarrega para virar o dia (nunca com uma janela aberta)
export function watchDay() {
  const check = () => { if (realToday() !== TODAY && !document.querySelector('dialog[open]')) location.reload() }
  const timer = setInterval(check, 60000)
  window.addEventListener('focus', check)
  return () => { clearInterval(timer); window.removeEventListener('focus', check) }
}

const two = (n: number) => String(n).padStart(2, '0')

// ---------- dias ----------
export const WEEK = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
export const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']
export const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10)
export const weekday = (d: string) => new Date(d).getUTCDay() // 0 = domingo
export const weekdayOf = (d: string) => (weekday(d) + 6) % 7 // 0 = segunda
export const dayName = (d: string) => DAYS[weekdayOf(d)]
export const mondayOf = (d: string) => addDays(d, -weekdayOf(d))
export const dayOf = (d: string) => Number(d.slice(8))

// ---------- meses ----------
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const monthIndex = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1 // para contar meses entre duas datas
const monthLower = (m: string) => MONTHS[monthIndex(m) % 12]
export const addMonths = (m: string, n: number) => `${Math.floor((monthIndex(m) + n) / 12)}-${two(((monthIndex(m) + n) % 12) + 1)}`
export const daysIn = (m: string) => new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0).getDate()
export const dateIn = (m: string, day: number) => `${m}-${two(Math.min(day, daysIn(m)))}` // dia 31 vira 30 ou 28 em mês curto
export const monthDays = (m: string) => Array.from({ length: daysIn(m) }, (_, i) => `${m}-${two(i + 1)}`)

// os dias da grade do mês, completando a primeira e a última semana
export function monthCells(month: string) {
  const days = monthDays(month)
  const before = weekdayOf(days[0])
  const after = (7 - ((before + days.length) % 7)) % 7
  return Array.from({ length: before + days.length + after }, (_, i) => addDays(days[0], i - before))
}

// ---------- textos ----------
export const monthName = (m: string) => { const name = monthLower(m); return name[0].toUpperCase() + name.slice(1) } // Dezembro
export const monthTitle = (m: string) => `${monthName(m)} de ${m.slice(0, 4)}` // Dezembro de 2026
export const monthShort = (m: string) => `${monthLower(m).slice(0, 3)}.` // dez.
export const dateShort = (d: string) => `${dayOf(d)} de ${monthShort(d)}` // 28 de dez.
export const dateFull = (d: string) => `${dateShort(d)} de ${d.slice(0, 4)}` // 28 de dez. de 2026
export const dateLong = (d: string) => `${dayOf(d)} de ${monthLower(d)}` // 28 de dezembro
export const shortDate = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}` // 28/12

// "7 a 13 de dezembro" ou "28 de dezembro a 3 de janeiro"
export function weekLabel(monday: string) {
  const sunday = addDays(monday, 6)
  return `${monday.slice(0, 7) === sunday.slice(0, 7) ? dayOf(monday) : dateLong(monday)} a ${dateLong(sunday)}`
}
