import { useEffect, useRef, useState } from 'react'
import Scroll from '../components/Scroll'
import Line from '../components/Line'
import TaskCard from './TaskCard'
import TaskModal from './TaskModal'
import TaskMonth from './TaskMonth'
import { useTasks } from './useTasks'
import { usePreference } from '../shared/usePreference'
import useCardDrag from '../components/useCardDrag'
import { DAYS, TODAY, addDays, mondayOf, shortDate, weekLabel, addMonths, monthTitle } from '../shared/dates'
import type { Task } from '../types'

const LANE_ICON: Record<string, string> = { 'Qualquer hora': 'relogio', Manhã: 'manha', Tarde: 'tarde', Noite: 'noite' }

const LANES = [['Qualquer hora', ''], ['Manhã', 'morning'], ['Tarde', 'sun'], ['Noite', 'moon']]

// `focus` é o dia que deve aparecer na tela (muda a semana mostrada)
export default function Tasks({ focus, setFocus }: { focus: string; setFocus: (date: string) => void }) {
  const { tasks, save, remove, toggle, check, move } = useTasks()
  const [editing, setEditing] = useState<Partial<Task> | null>(null) // tarefa aberta na janela
  const onNew = (start: Partial<Task> = {}) => setEditing(start)
  const board = useRef<HTMLDivElement>(null)
  const [view, setView] = usePreference('tarefas-visao', ['semana', 'mes'])
  const byMonth = view === 'mes'
  const month = focus.slice(0, 7)
  const goMonth = (n: number) => {
    const to = addMonths(month, n)
    setFocus(TODAY.startsWith(to) ? TODAY : `${to}-01`)
  }
  const [drag, startDrag] = useCardDrag(board, move)
  const card = (t: Task) => <TaskCard key={t.id} {...{ t, drag, startDrag }} onEdit={setEditing} onToggle={toggle} onCheck={check} />
  const monday = mondayOf(focus)
  const noDay = tasks.filter((t) => !t.date)

  // rola o quadro até o dia em foco
  useEffect(() => {
    if (!board.current) return
    const col = board.current.querySelector<HTMLElement>(`[data-day="${focus}"]`)
    if (col) board.current.scrollLeft = col.offsetLeft - board.current.offsetLeft
  }, [focus, view])

  return (
    <section className="page active">
      <div className="crumb">Organize / Tarefas</div>
      <div className="page-head">
        <h1 className="page-title">Tarefas <em>A semana e o calendário</em></h1>
      </div>
      <div className="toolbar">
        <div className="seg-toggle big">
          <button className={byMonth ? '' : 'on'} aria-pressed={!byMonth} onClick={() => setView('semana')}>Semana</button>
          <button className={byMonth ? 'on' : ''} aria-pressed={byMonth} onClick={() => setView('mes')}>Calendário</button>
        </div>
        <div className="week-nav">
          <button aria-label={byMonth ? 'Mês anterior' : 'Semana anterior'} onClick={() => (byMonth ? goMonth(-1) : setFocus(addDays(monday, -7)))}>‹</button>
          <span>{byMonth ? monthTitle(month) : weekLabel(monday)}</span>
          <button aria-label={byMonth ? 'Próximo mês' : 'Próxima semana'} onClick={() => (byMonth ? goMonth(1) : setFocus(addDays(monday, 7)))}>›</button>
        </div>
        <button className="ghost-chip dashed" onClick={() => onNew()}>+ Nova tarefa</button>
      </div>

      {noDay.length > 0 && (
        <div className="no-day">
          <h2>Sem dia marcado</h2>
          <div className="nd-list">
            {noDay.map(card)}
          </div>
        </div>
      )}

      {byMonth && <TaskMonth {...{ month, tasks, drag, startDrag, onNew }} onEdit={setEditing} onDay={(date) => { setFocus(date); setView('semana') }} />}

      {!byMonth && <Scroll axis="x" className="kanban" ref={board}>
        {DAYS.map((day, i) => {
          const date = addDays(monday, i)
          const today = date === TODAY
          const mine = tasks.filter((t) => t.date === date)
          const count = mine.filter((t) => t.status !== 'done').length
          return (
            <div className={'k-col' + (today ? ' today' : '')} key={date} data-day={date}>
              <div className="k-colhead">
                <span className={today ? 'hl' : ''}>
                  {day} <i>{shortDate(date)}</i>{count > 0 && <> <b className="cnt">{count}</b></>}
                </span>
                <button aria-label={`Nova tarefa em ${day}`} onClick={() => onNew({ date })}>+</button>
              </div>
              <Scroll className="k-lanes">
              {LANES.map(([tag, cls]) => {
                const own = mine.filter((t) => t.period === tag)
                const empty = own.length === 0
                const over = drag?.over?.date === date && drag.over.period === tag
                if (tag === 'Qualquer hora' && empty) return null
                return (
                  <div className={'lane' + (over ? ' over' : '')} key={tag} data-lane={tag}>
                    <div className={('lane-tag ' + cls).trim()}><Line name={LANE_ICON[tag]} size={15} />{tag}</div>
                    {own.map(card)}
                    {empty && <div className="drop">{drag ? 'Solte aqui' : 'Nada por aqui'}</div>}
                  </div>
                )
              })}
              </Scroll>
            </div>
          )
        })}
      </Scroll>}

      {editing && <TaskModal task={editing} onClose={() => setEditing(null)}
        onSave={(t) => { save(t); setEditing(null); if (t.date) setFocus(t.date) }}
        onDelete={(id) => { remove(id); setEditing(null) }} />}
    </section>
  )
}
