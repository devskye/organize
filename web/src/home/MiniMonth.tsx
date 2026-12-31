import { eventsOn } from '../calendar/rules'
import { DAYS, TODAY, dateLong, monthCells } from '../shared/dates'
import type { AgendaEvent } from '../types'

// Calendário pequeno da Início: clicar em um dia abre a Agenda nele; o ponto marca dia com compromisso
export default function MiniMonth({ month, events, onDay }: { month: string; events: AgendaEvent[]; onDay: (date: string) => void }) {
  return (
    <div className="mini">
      {DAYS.map((d) => <abbr key={d} title={d}>{d[0]}</abbr>)}
      {monthCells(month).map((date) => {
        const count = eventsOn(events, date).length
        const kind = (date.startsWith(month) ? '' : 'out ') + (date === TODAY ? 'now ' : '') + (count ? 'has' : '')
        return <button key={date} className={kind} aria-label={`Abrir ${dateLong(date)} na Agenda${count ? `, ${count} na lista` : ''}`} onClick={() => onDay(date)}>{Number(date.slice(8))}</button>
      })}
    </div>
  )
}
