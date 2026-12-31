import Line from './Line'
import { dateLong, TODAY, WEEK, monthCells } from '../shared/dates'
import type { Drag, StartDrag } from './useCardDrag'

/** Um item dentro de um dia. `fixed` não abre nem arrasta; `still` abre, mas não arrasta. */
export interface GridItem { key: string; id: string; title: string; color: string; done?: boolean; fixed?: boolean; still?: boolean }

interface Props<T extends GridItem> {
  month: string; itemsOf: (date: string) => T[]; noun: [one: string, many: string]; addLabel: string; dayHint: string; selected?: string
  drag: Drag | null; startDrag: StartDrag; onAdd: (date: string) => void; onOpen: (item: T) => void; onDay: (date: string) => void
}

const ROOM = 3 // linhas que cabem em cada dia

// Mês em grade, usado em Tarefas e na Agenda
export default function MonthGrid<T extends GridItem>({ month, itemsOf, noun, addLabel, dayHint, selected, drag, startDrag, onAdd, onOpen, onDay }: Props<T>) {
  return (
    <div className={'cal' + (selected ? ' pick' : '')}>
      <div className="cal-week" aria-hidden="true">{WEEK.map((d) => <span key={d}>{d}</span>)}</div>
      <div className="cal-grid">
        {monthCells(month).map((date) => {
          const mine = itemsOf(date)
          const shown = mine.length > ROOM ? mine.slice(0, ROOM - 1) : mine
          const name = dateLong(date)
          return (
            <div key={date} data-cal-day={date}
              className={'cal-day' + (date.startsWith(month) ? '' : ' muted') + (date === TODAY ? ' today' : '') + (date === selected ? ' selected' : '') + (drag?.over?.date === date ? ' over' : '')}>
              <button className="cal-num" onClick={() => onDay(date)} aria-pressed={selected ? date === selected : undefined}
                aria-label={`Abrir ${name}, ${mine.length} ${noun[mine.length === 1 ? 0 : 1]}`} title={dayHint}>{Number(date.slice(8))}</button>
              <button className="cal-add" onClick={() => onAdd(date)} aria-label={`${addLabel} em ${name}`} title={addLabel}><Line name="mais" size={14} /></button>
              <div className="cal-list">
                {shown.map((i) => (i.fixed
                  ? <div key={i.key} className="cal-task fixed" title={i.title}><i style={{ background: i.color }} /><span>{i.title}</span></div>
                  : (
                    <button key={i.key} title={i.title} onClick={() => onOpen(i)} onPointerDown={i.still ? undefined : (e) => startDrag(e, i.id)}
                      className={'cal-task' + (i.done ? ' done' : '') + (drag?.id === i.id ? ' moving' : '')}>
                      <i style={{ background: i.color }} /><span>{i.title}</span>
                    </button>
                  )))}
                {mine.length > shown.length && <button className="cal-more" onClick={() => onDay(date)}>+{mine.length - shown.length} {noun[mine.length - shown.length === 1 ? 0 : 1]}</button>}
              </div>
              {mine.length > 0 && <span className="cal-dots" aria-hidden="true">{mine.slice(0, 4).map((i) => <i key={i.key} style={{ background: i.color }} />)}</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
