import { useRef, useState } from 'react'
import EventModal from './EventModal'
import { useCalendar } from './useCalendar'
import { usePreference } from '../shared/usePreference'
import Line from '../components/Line'
import MonthGrid from '../components/MonthGrid'
import useCardDrag from '../components/useCardDrag'
import { TYPES, colorOf, eventsOn, timeText, typeName, upcoming } from './rules'
import { addDays, addMonths, monthTitle, monthDays, dateLong, dayName, TODAY } from '../shared/dates'
import type { AgendaEvent, Occurrence } from '../types'

const dayTitle = (date: string) => {
  const near = ({ [TODAY]: 'Hoje', [addDays(TODAY, 1)]: 'Amanhã', [addDays(TODAY, -1)]: 'Ontem' } as Record<string, string | undefined>)[date]
  return `${near ?? dayName(date)}, ${dateLong(date)}`
}

function Item({ e, showDay, onOpen }: { e: Occurrence; showDay?: boolean; onOpen: (e: Occurrence) => void }) {
  const when = e.fixed ? typeName(e) : timeText(e)
  const details = [showDay && dayTitle(e.on), (!showDay || e.time) && when, e.place].filter(Boolean).join(', ')
  const body = (
    <>
      <i className="ev-dot" style={{ background: colorOf(e) }} />
      <span>
        <b>{e.title}</b>
        <small>{details}</small>
      </span>
      {e.repeat && <Line name="repetir" size={15} />}
    </>
  )
  return e.fixed ? <div className="ev">{body}</div> : <button className="ev" onClick={() => onOpen(e)}>{body}</button>
}

/** `day` é o dia escolhido; o mês dele é o que aparece */
export default function Calendar({ day, setDay }: { day: string; setDay: (date: string) => void }) {
  const { events, save, remove, move, skip, end } = useCalendar()
  const [view, show] = usePreference('agenda-visao', ['mes', 'lista'])
  const [editing, setEditing] = useState<Partial<Occurrence> | null>(null)
  const [off, setOff] = useState<string[]>([]) // tipos escondidos pela legenda
  const month = day.slice(0, 7)

  const close = () => setEditing(null)
  const [drag, startDrag] = useCardDrag(useRef(null), (id, { date }) => { if (date) { move(id, date); setDay(date) } })

  const goMonth = (n: number) => {
    const to = addMonths(month, n)
    setDay(TODAY.startsWith(to) ? TODAY : `${to}-01`)
  }
  const visible = (list: Occurrence[]) => list.filter((e) => !off.includes(e.type))
  const on = (date: string) => visible(eventsOn(events, date))
  const add = (date: string) => setEditing({ date })

  const saveEvent = (event: AgendaEvent) => {
    save(event)
    if (!event.repeat || !editing?.id) setDay(event.date)
    setOff((all) => all.filter((t) => t !== event.type)) // o que acabou de ser salvo sempre aparece
    close()
  }

  const itemsOf = (date: string) => on(date).map((e) => ({
    key: e.id, id: e.id, title: e.time ? `${e.time} ${e.title}` : e.title, color: colorOf(e), fixed: e.fixed, still: !!e.repeat, event: e,
  }))
  const today = on(day)
  const next = visible(upcoming(events, TODAY, 40)).filter((e) => e.on !== day).slice(0, 4)
  const groups = view === 'lista' ? monthDays(month).map((date) => [date, on(date)] as const).filter(([, list]) => list.length) : []

  return (
    <section className="page active">
      <div className="toolbar">
        <div className="seg-toggle big">
          <button className={view === 'mes' ? 'on' : ''} aria-pressed={view === 'mes'} onClick={() => show('mes')}>Calendário</button>
          <button className={view === 'lista' ? 'on' : ''} aria-pressed={view === 'lista'} onClick={() => show('lista')}>Lista</button>
        </div>
        <div className="week-nav">
          <button aria-label="Mês anterior" onClick={() => goMonth(-1)}>‹</button>
          <span>{monthTitle(month)}</span>
          <button aria-label="Próximo mês" onClick={() => goMonth(1)}>›</button>
        </div>
        <button className="ghost-chip" onClick={() => add(day)}>+ Novo compromisso</button>
      </div>

      {view === 'mes' ? (
        <div className="ag-body">
          <MonthGrid {...{ month, itemsOf, drag, startDrag }} selected={day} noun={['compromisso', 'compromissos']} addLabel="Novo compromisso" dayHint="Ver este dia"
            onAdd={add} onOpen={(i) => setEditing(i.event)} onDay={setDay} />
          <aside className="ag-side">
            <h2>{dayTitle(day)}</h2>
            {today.map((e) => <Item key={e.id} e={e} onOpen={setEditing} />)}
            {!today.length && <p className="ag-none">Nada marcado neste dia.</p>}
            <h3>Próximos</h3>
            {next.map((e) => <Item key={e.id + e.on} e={e} showDay onOpen={setEditing} />)}
            {!next.length && <p className="ag-none">Nada pela frente.</p>}
          </aside>
        </div>
      ) : (
        <div className="ag-list">
          {groups.map(([date, list]) => (
            <div className={'ag-group' + (date === TODAY ? ' now' : '')} key={date}>
              <h2>{dayTitle(date)}</h2>
              <div>{list.map((e) => <Item key={e.id} e={e} onOpen={setEditing} />)}</div>
            </div>
          ))}
          {!groups.length && (
            <div className="ag-blank"><Line name="agenda" size={24} /><b>Nada marcado em {monthTitle(month).toLowerCase()}</b><p>Use “Novo compromisso” para marcar o primeiro.</p></div>
          )}
        </div>
      )}

      <div className="ag-types" role="group" aria-label="Tipos que aparecem">
        {Object.entries(TYPES).map(([id, [name, color]]) => (
          <button key={id} aria-pressed={!off.includes(id)} title={off.includes(id) ? 'Mostrar' : 'Esconder'}
            onClick={() => setOff((all) => (all.includes(id) ? all.filter((t) => t !== id) : [...all, id]))}><i className="ev-dot" style={{ background: color }} />{name}</button>
        ))}
      </div>

      {editing && (
        <EventModal event={editing} onSave={saveEvent} onClose={close} onDelete={(id) => { remove(id); close() }}
          onSkip={(id, date) => { skip(id, date); close() }} onEnd={(id, date) => { end(id, date); close() }} />
      )}
    </section>
  )
}
