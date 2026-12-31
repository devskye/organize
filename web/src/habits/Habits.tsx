import { useState } from 'react'
import Scroll from '../components/Scroll'
import Line from '../components/Line'
import HabitModal from './HabitModal'
import { useHabits } from './useHabits'
import { dateLong, dayName, TODAY, addDays, mondayOf, weekLabel, WEEK, addMonths, monthCells, monthTitle } from '../shared/dates'
import { applies, checkOf, colorOf, isDone, monthStats, schedule, streak, todayCount } from './rules'
import type { Habit } from '../types'

interface RowProps { onEdit: (habit: Habit) => void; onToggle: (id: string, date: string) => void }

export default function Habits() {
  const { habits, save, remove, mark } = useHabits()
  const [editing, setEditing] = useState<Partial<Habit> | null>(null) // hábito aberto na janela
  const [monday, setMonday] = useState(mondayOf(TODAY))
  const [month, setMonth] = useState(TODAY.slice(0, 7))
  const week = WEEK.map((_, i) => addDays(monday, i))
  const today = todayCount(habits)

  const stats = habits.map((h) => ({ h, ...monthStats(h, month) }))
  const valid = stats.reduce((n, s) => n + s.valid, 0)
  const total = valid ? Math.round((stats.reduce((n, s) => n + s.done, 0) / valid) * 100) : 0

  return (
    <section className="page active">
      <div className="crumb">Organize / Hábitos</div>
      <div className="page-head"><h1 className="page-title">Hábitos <em>O que você repete</em></h1></div>

      <div className="hab-today-date">Hoje, {dayName(TODAY).toLowerCase()}, {dateLong(TODAY)}</div>
      <div className="hab-today-count">{today.total ? `${today.done} de ${today.total} feitos hoje` : 'Nenhum hábito para hoje'}</div>

      {/* SEMANA */}
      <div className="card">
        <div className="hab-week-head">
          <h3>Semana</h3>
          <div className="hab-weeknav">
            <button onClick={() => setMonday(addDays(monday, -7))} aria-label="Semana anterior">‹</button>
            <span>{weekLabel(monday)}</span>
            <button onClick={() => setMonday(addDays(monday, 7))} aria-label="Próxima semana">›</button>
          </div>
        </div>

        <Scroll axis="x" className="hab-scroll">
          <div className="hab-grid">
            <div />
            {week.map((date, i) => (
              <div className={`gh${i === 6 ? ' dom' : ''}`} key={date}>{WEEK[i]}<b>{Number(date.slice(8))}</b></div>
            ))}
            <div className="gh">Seguidos</div>
            {habits.map((h) => <HabRow key={h.id} h={h} week={week} onEdit={setEditing} onToggle={mark} />)}
          </div>
        </Scroll>
        <button className="hab-newrow" onClick={() => setEditing({})}><Line name="mais" size={16} />Novo hábito</button>
      </div>

      {/* O MÊS */}
      <div className="hab-month">
        <div className="card hm-card">
          <div className="hm-head"><h3>O mês</h3><div className="hm-pct">{total}%</div></div>
          <div className="hm-sub"><span>{monthTitle(month)}</span><span>Dos hábitos feitos</span></div>
          <Scroll className="hm-list" tabIndex={habits.length > 5 ? 0 : undefined} role="group" aria-label="Hábitos no mês">
          {stats.map(({ h, valid: n, done, pct }) => (
            <div className="hm-row" key={h.id}>
              <div className="hm-top">
                <span className="ava"><Line name={h.icon} size={17} /></span>
                <span className="nm">{h.name}</span>
                <span className="vz">{done} de {n} {n === 1 ? 'dia' : 'dias'}</span>
                <span className="pc">{pct}%</span>
              </div>
              <div className="hm-bar"><span style={{ width: `${pct}%`, background: colorOf(h) }} /></div>
            </div>
          ))}
          {!habits.length && <p className="hab-none">Crie um hábito para acompanhar o mês.</p>}
          </Scroll>
        </div>

        {/* calendário do mês */}
        <div className="card">
          <div className="hcal-head">
            <button onClick={() => setMonth(addMonths(month, -1))} aria-label="Mês anterior">‹</button>
            <span>{monthTitle(month)}</span>
            <button onClick={() => setMonth(addMonths(month, 1))} aria-label="Próximo mês">›</button>
          </div>
          <div className="hcal-week">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}</div>
          <div className="hcal-grid">
            {monthCells(month).map((date) => {
              const muted = !date.startsWith(month)
              const done = muted ? [] : habits.filter((h) => isDone(h, date))
              return (
                <div className={`hcal-day${muted ? ' muted' : ''}${done.length ? ' rec' : ''}${date === TODAY ? ' today' : ''}`} key={date}
                  title={done.map((h) => h.name).join(', ') || undefined}>
                  {Number(date.slice(8))}
                  {done.length > 0 && (
                    <div className="hcal-dots">{done.slice(0, 5).map((h) => <i key={h.id} style={{ background: colorOf(h) }} />)}</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {editing && <HabitModal habit={editing} onClose={() => setEditing(null)}
        onSave={(h) => { save(h); setEditing(null) }} onDelete={(id) => { remove(id); setEditing(null) }} />}
    </section>
  )
}

function HabRow({ h, week, onEdit, onToggle }: RowProps & { h: Habit; week: string[] }) {
  return (
    <>
      <div className="hab-name">
        <span className="hab-ava"><Line name={h.icon} size={17} /></span>
        <button className="hab-edit" onClick={() => onEdit(h)} title="Editar hábito">
          <span className="nm"><i style={{ background: colorOf(h) }} />{h.name}</span>
          <small>{schedule(h)}</small>
        </button>
      </div>
      {week.map((date) => {
        const done = isDone(h, date)
        const on = applies(h, date)
        return (
          <div className="hab-cell" key={date}>
            {on ? (
              <button className={`hc ${done ? 'did' : date === TODAY ? 'today' : 'empty'}`} disabled={date > TODAY}
                style={done ? { background: colorOf(h), borderColor: colorOf(h), color: checkOf(h) } : undefined}
                aria-pressed={done} aria-label={`${h.name}, ${dateLong(date)}`} onClick={() => onToggle(h.id, date)}>
                {done && '✓'}
              </button>
            ) : <span className="hc faded" />}
          </div>
        )
      })}
      <div className="hab-streak">{streak(h)}</div>
    </>
  )
}
