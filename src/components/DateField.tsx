import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import Line from './Line'
import { TODAY, addDays, addMonths, dateFull, dateIn, dayOf, monthTitle, weekday } from '../shared/dates'

// tamanho do calendário, igual ao do CSS
const WIDTH = 270
const HEIGHT = 334
const WEEK = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']

interface Props { label: string; value: string; onChange: (date: string) => void; min?: string }

// Campo de data próprio: <DateField label="Dia" value={d} onChange={setD} min={TODAY} />
// Setas mudam o dia, Page Up e Page Down mudam o mês, Enter escolhe, Esc fecha.
export default function DateField({ label, value, onChange, min = '' }: Props) {
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(value) // dia em destaque; o mês dele é o que aparece
  const byKeyboard = useRef(false)
  const month = active.slice(0, 7)

  const go = (date: string) => setActive(date < min ? min : date)
  const start = addDays(`${month}-01`, -weekday(`${month}-01`))
  const days = Array.from({ length: 42 }, (_, n) => addDays(start, n))

  // abre abaixo do botão, ou acima se faltar espaço, sem sair da tela
  const place = () => {
    const b = button.current!.getBoundingClientRect()
    const below = b.bottom + 6 + HEIGHT <= window.innerHeight
    Object.assign(box.current!.style, {
      top: `${below ? b.bottom + 6 : Math.max(8, b.top - 6 - HEIGHT)}px`,
      left: `${Math.max(8, Math.min(b.right - WIDTH, window.innerWidth - WIDTH - 8))}px`,
    })
  }

  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!box.current?.contains(e.target as Node)) box.current?.hidePopover() }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  // o foco acompanha o dia ao abrir e ao usar o teclado, mas não ao clicar nas setas do mês
  useEffect(() => {
    if (open && byKeyboard.current) box.current?.querySelector<HTMLElement>(`[data-date="${active}"]`)?.focus()
    byKeyboard.current = false
  }, [open, active])

  const choose = (date: string) => {
    onChange(date)
    box.current?.hidePopover()
    button.current?.focus()
  }

  // Esc fecha só o calendário, não a janela em que ele está
  const escape = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return
    e.preventDefault()
    e.stopPropagation()
    box.current?.hidePopover()
    button.current?.focus()
  }

  const key = (e: KeyboardEvent) => {
    const moves: Record<string, (() => string) | undefined> = {
      ArrowLeft: () => addDays(active, -1), ArrowRight: () => addDays(active, 1), ArrowUp: () => addDays(active, -7), ArrowDown: () => addDays(active, 7),
      Home: () => addDays(active, -weekday(active)), End: () => addDays(active, 6 - weekday(active)),
      PageUp: () => dateIn(addMonths(month, -1), dayOf(active)), PageDown: () => dateIn(addMonths(month, 1), dayOf(active)),
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    byKeyboard.current = true
    go(move())
  }
  const turn = (n: number) => go(dateIn(addMonths(month, n), dayOf(active)))

  return (
    <>
      <button type="button" ref={button} className="dt-btn" onKeyDown={escape} popoverTarget={id} aria-haspopup="dialog" aria-expanded={open} aria-label={`${label}: ${dateFull(value)}`}>
        {dateFull(value)}<Line name="agenda" size={16} />
      </button>
      <div
        ref={box} id={id} popover="auto" className="dt-box" role="dialog" aria-label={label} onKeyDown={escape}
        onBeforeToggle={(e) => { if (e.newState === 'open') { place(); byKeyboard.current = true; go(value) } }}
        onToggle={(e) => setOpen(e.newState === 'open')}
      >
        <header>
          <button type="button" onClick={() => turn(-1)} disabled={`${month}-01` <= min} aria-label="Mês anterior"><Line name="esquerda" size={16} /></button>
          <b aria-live="polite">{monthTitle(month)}</b>
          <button type="button" onClick={() => turn(1)} aria-label="Próximo mês"><Line name="direita" size={16} /></button>
        </header>
        <div className="dt-grid" aria-hidden="true">{WEEK.map((d, i) => <small key={i}>{d}</small>)}</div>
        <div className="dt-grid" onKeyDown={key}>
          {days.map((d) => (
            <button
              type="button" key={d} data-date={d} disabled={d < min} tabIndex={d === active ? 0 : -1}
              className={d.startsWith(month) ? '' : 'other'} aria-pressed={d === value} aria-current={d === TODAY ? 'date' : undefined}
              aria-label={dateFull(d)} onClick={() => choose(d)}
            >{dayOf(d)}</button>
          ))}
        </div>
        <footer>
          <button type="button" onClick={() => choose(TODAY)} disabled={TODAY < min}>Hoje</button>
          <button type="button" onClick={() => choose(dateIn(addMonths(TODAY.slice(0, 7), 1), dayOf(TODAY)))}>Daqui a um mês</button>
        </footer>
      </div>
    </>
  )
}
