import { useEffect, useRef, useState } from 'react'
import Line from '../components/Line'
import PageIcon from '../components/PageIcon'
import Scroll from '../components/Scroll'
import { useCalendar } from '../calendar/useCalendar'
import { useHomeFinance } from '../finance/calc'
import { useHabits } from '../habits/useHabits'
import { useTasks } from '../tasks/useTasks'
import { THIS_MONTH, TODAY } from '../shared/dates'
import { noticesOf } from './rules'
import type { Page } from '../types'

// Sininho: quantos avisos há e a lista deles; clicar em um abre a tela dele
export default function Bell({ onOpen }: { onOpen: (page: Page) => void }) {
  const { tasks } = useTasks()
  const { habits } = useHabits()
  const { events } = useCalendar()
  const { result } = useHomeFinance(THIS_MONTH)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const list = noticesOf({ tasks, habits, events, bills: result?.bills ?? [] }, TODAY)

  useEffect(() => { // fecha com Esc ou clicando fora
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus() } }
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown) }
  }, [open])

  return (
    <div className="bell" ref={box}>
      <button className="t-icon" title="Notificações" aria-label={`Notificações: ${list.length}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Line name="sino" size={18} />{list.length > 0 && <b aria-hidden="true">{list.length > 9 ? '9+' : list.length}</b>}
      </button>
      {open && <section className="bell-list" aria-label="Notificações">
        <h2>Notificações</h2>
        {list.length ? <Scroll className="bell-scroll">
          {list.map((n) => (
            <button key={n.id} onClick={() => { onOpen(n.page); setOpen(false) }}>
              <PageIcon page={n.page} size={32} /><span>{n.title}<small className={n.late ? 'late' : ''}>{n.text}</small></span>
            </button>
          ))}
        </Scroll> : <p>Tudo em dia por aqui.</p>}
      </section>}
    </div>
  )
}
