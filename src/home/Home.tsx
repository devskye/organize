import { useState, type ReactNode } from 'react'
import Line from '../components/Line'
import PageIcon from '../components/PageIcon'
import Scroll from '../components/Scroll'
import TaskModal from '../tasks/TaskModal'
import HabitModal from '../habits/HabitModal'
import { useTasks } from '../tasks/useTasks'
import { useHabits } from '../habits/useHabits'
import { useCalendar } from '../calendar/useCalendar'
import { useFinance } from '../finance/useFinance'
import { reached } from '../finance/rules'
import { timeText, upcoming } from '../calendar/rules'
import { applies, isDone } from '../habits/rules'
import { DAYS, THIS_MONTH, TODAY, addDays, addMonths, dateShort, mondayOf, monthName } from '../shared/dates'
import MiniMonth from './MiniMonth'
import MoneyCard from './MoneyCard'
import { countdown } from './rules'
import type { Page } from '../types'

const PERIOD = ['Manhã', 'Tarde', 'Noite', 'Qualquer hora']
const WEEK_DAYS = Array.from({ length: 7 }, (_, i) => addDays(mondayOf(TODAY), i))

interface CardProps { area: string; icon: ReactNode; title: string; onAll: () => void; onAdd?: [label: string, action: () => void]; tools?: ReactNode; children: ReactNode }

function Card({ area, icon, title, onAll, onAdd, tools, children }: CardProps) {
  return (
    <section className={'hq-card ' + area}>
      <header>
        <h2>{icon}{title}</h2>
        {onAdd && <button className="hq-add" onClick={onAdd[1]} title={onAdd[0]} aria-label={onAdd[0]}><Line name="mais" size={15} /></button>}
        {tools}
        <button className="hq-all" onClick={onAll} aria-label={`Ver tudo em ${title}`}>Ver tudo<Line name="seta" size={14} /></button>
      </header>
      {children}
    </section>
  )
}

const Empty = ({ children, action, onClick }: { children: ReactNode; action: string; onClick: () => void }) => (
  <div className="hq-empty"><p>{children}</p><button className="btn soft sm" onClick={onClick}>{action}</button></div>
)

/** `onTaskDate` avisa o dia da tarefa criada, para Tarefas abrir nele; `onDay` abre a Agenda em um dia */
interface Props { setPage: (page: Page) => void; onTaskDate: (date: string) => void; onDay: (date: string) => void }

export default function Home({ setPage, onTaskDate, onDay }: Props) {
  const { tasks, save: saveTask, toggle } = useTasks()
  const { habits, save: saveHabit, mark } = useHabits()
  const { events } = useCalendar()
  const { data } = useFinance()
  const [adding, setAdding] = useState<'' | 'tarefa' | 'habito'>('') // janela aberta
  const [month, setMonth] = useState(THIS_MONTH) // mês do calendário
  const close = () => setAdding('')

  const [next, ...later] = upcoming(events, TODAY, 5)
  const today = tasks.filter((t) => t.date === TODAY).sort((a, b) => PERIOD.indexOf(a.period) - PERIOD.indexOf(b.period))
  const late = tasks.filter((t) => t.status !== 'done' && t.date && t.date < TODAY).sort((a, b) => a.date!.localeCompare(b.date!))
  const day = [...today, ...late] // as de hoje e, depois, o que ficou para trás
  const goals = [...data.goals].sort((a, b) => Number(reached(a)) - Number(reached(b)))

  return (
    <div className="page active home">
      <MoneyCard onOpen={() => setPage('financeiro')} />

      <Card area="a-habitos" icon={<PageIcon page="habitos" size={36} />} title="Hábitos" onAll={() => setPage('habitos')} onAdd={['Adicionar hábito', () => setAdding('habito')]}>
        {habits.length ? <Scroll className="hq-scroll">
          <table className="wk">
            <thead><tr><td />{WEEK_DAYS.map((d, i) => <th key={d} scope="col" className={d === TODAY ? 'now' : ''}><abbr title={DAYS[i]}>{DAYS[i][0]}</abbr></th>)}</tr></thead>
            <tbody>{habits.map((h) => (
              <tr key={h.id}>
                <th scope="row"><span title={h.name}>{h.name}</span></th>
                {WEEK_DAYS.map((d, i) => (
                  <td key={d} className={d === TODAY ? 'now' : ''}>
                    {applies(h, d)
                      ? <button disabled={d > TODAY} aria-pressed={isDone(h, d)} aria-label={`${h.name}, ${DAYS[i]}`} onClick={() => mark(h.id, d)}>{isDone(h, d) && <Line name="check" size={13} />}</button>
                      : <i />}
                  </td>
                ))}
              </tr>
            ))}</tbody>
          </table>
        </Scroll> : <Empty action="Criar hábito" onClick={() => setAdding('habito')}>Plante um hábito e veja a semana dele aqui.</Empty>}
        <div className="habit-deco" aria-hidden="true">
          <img className="habit-deco-sprout" src="/art/habitos-card-broto.webp" alt="" draggable={false} />
          <img className="habit-deco-tree" src="/art/habitos-card-arvore.webp" alt="" draggable={false} />
          <img className="habit-deco-leaves" src="/art/habitos-card-folhas.webp" alt="" draggable={false} />
          <img className="habit-deco-soot habit-deco-soot-first" src="/icones/poeirinha-conta.png" alt="" draggable={false} />
          <img className="habit-deco-soot habit-deco-soot-second" src="/icones/poeirinha-conta.png" alt="" draggable={false} />
        </div>
      </Card>

      <Card area="a-mes" icon={<PageIcon page="agenda" size={36} />} title={monthName(month) + (month.slice(0, 4) === THIS_MONTH.slice(0, 4) ? '' : ` ${month.slice(0, 4)}`)} onAll={() => setPage('agenda')}
        tools={<>
          <button className="hq-add" aria-label="Mês anterior" title="Mês anterior" onClick={() => setMonth(addMonths(month, -1))}><Line name="esquerda" size={15} /></button>
          <button className="hq-add" aria-label="Próximo mês" title="Próximo mês" onClick={() => setMonth(addMonths(month, 1))}><Line name="direita" size={15} /></button>
        </>}>
        <MiniMonth month={month} events={events} onDay={onDay} />
      </Card>

      <Card area="a-tarefas" icon={<PageIcon page="tarefas" size={36} />} title="Tarefas de hoje" onAll={() => setPage('tarefas')} onAdd={['Adicionar tarefa', () => setAdding('tarefa')]}>
        {day.length ? <Scroll className="hq-scroll">
          {day.map((t) => (
            <label className={'hq-task' + (t.status === 'done' ? ' done' : '')} key={t.id}>
              <input type="checkbox" checked={t.status === 'done'} onChange={() => toggle(t.id)} />
              <span>{t.title}</span><small>{t.date! < TODAY ? 'Atrasada' : t.period}</small>
            </label>
          ))}
        </Scroll> : <Empty action="Criar tarefa" onClick={() => setAdding('tarefa')}>Nada para hoje. Pode descansar na sombra.</Empty>}
      </Card>

      <Card area="a-metas" icon={<Line name="metas" size={18} />} title="Suas metas" onAll={() => setPage('financeiro')}>
        {goals.length ? <Scroll className="hq-scroll">
          {goals.map((g) => {
            const percent = Math.min(100, Math.floor((g.saved / g.target) * 100))
            return <div className="hq-goal" key={g.id}><p><span>{g.name}</span><small>{percent}%</small></p><div className="hq-bar2"><i style={{ width: `${percent}%` }} /></div></div>
          })}
        </Scroll> : <Empty action="Criar no Financeiro" onClick={() => setPage('financeiro')}>Escolha algo para juntar dinheiro aos poucos.</Empty>}
      </Card>

      <Card area="a-agenda" icon={<PageIcon page="agenda" size={36} />} title="Sua agenda" onAll={() => setPage('agenda')}>
        <div className="ag-next"><b>{countdown(TODAY, next.on)}</b><p>{next.title}, {dateShort(next.on)}{next.time && `, ${timeText(next)}`}</p></div>
        <Scroll className="hq-scroll">
          <ul className="hq-rows">{later.map((e) => <li key={e.id + e.on}><span>{e.title}</span><small>{e.on === TODAY ? timeText(e) : dateShort(e.on)}</small></li>)}</ul>
        </Scroll>
      </Card>

      {adding === 'tarefa' && <TaskModal task={{}} onClose={close} onSave={(t) => { saveTask(t); close(); if (t.date) onTaskDate(t.date) }} />}
      {adding === 'habito' && <HabitModal habit={{}} onClose={close} onSave={(h) => { saveHabit(h); close() }} />}
    </div>
  )
}
