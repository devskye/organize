import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import type { Move } from '../types'

export interface Drag { id: string; over: Move | null }
export type StartDrag = (e: ReactPointerEvent<HTMLElement>, id: string) => void

const EDGE = 60 // distância da borda (px) em que o quadro começa a rolar sozinho
const HOLD = 300 // no toque, segurar este tempo (ms) começa a arrastar

// Descobre onde a nota cairia: dia, período e antes de qual nota.
function targetAt(x: number, y: number, id: string): Move | null {
  const el = document.elementFromPoint(x, y)
  if (el?.closest('.no-day')) return { date: null, period: null, before: null }
  const day = el?.closest<HTMLElement>('[data-cal-day]') // calendário do mês: muda só a data
  if (day) return { date: day.dataset.calDay!, period: null, before: null }
  const col = el?.closest<HTMLElement>('.k-col')
  if (!el || !col) return null
  const lanes = [...col.querySelectorAll<HTMLElement>('[data-lane]')]
  const lane = el.closest<HTMLElement>('[data-lane]') ?? lanes.findLast((l) => l.getBoundingClientRect().top <= y) ?? lanes[0]
  const next = [...lane.querySelectorAll<HTMLElement>('[data-task]')].find((c) => {
    const r = c.getBoundingClientRect()
    return c.dataset.task !== id && y < r.top + r.height / 2
  })
  return { date: col.dataset.day!, period: lane.dataset.lane!, before: next?.dataset.task ?? null }
}

// Arrastar notas com mouse (mover) ou toque (segurar e mover). Esc cancela.
export default function useCardDrag(board: RefObject<HTMLElement | null>, onMove: (id: string, to: Move) => void): [Drag | null, StartDrag] {
  const [drag, setDrag] = useState<Drag | null>(null)
  const cleanup = useRef<(() => void) | null>(null)
  useEffect(() => () => cleanup.current?.(), [])

  const startDrag: StartDrag = (e, id) => {
    if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest('.kc-toggle,.kc-check-area')) return
    cleanup.current?.()
    const card = e.currentTarget
    const mouse = e.pointerType === 'mouse'
    const start = { x: e.clientX, y: e.clientY }
    let { x, y } = start
    let ghost: HTMLElement | null = null
    let over: Move | null = null
    let frame = 0

    const update = () => {
      ghost!.style.transform = `translate(${x - start.x}px, ${y - start.y}px) rotate(1.5deg)`
      const next = targetAt(x, y, id)
      if (JSON.stringify(next) !== JSON.stringify(over)) {
        over = next
        setDrag({ id, over })
      }
    }

    // rola o quadro (de lado) e o dia (para cima/baixo) quando a nota chega na borda
    const autoScroll = () => {
      if (!board.current) return // no calendário não há quadro para rolar
      const b = board.current.getBoundingClientRect()
      const dx = x < b.left + EDGE ? -12 : x > b.right - EDGE ? 12 : 0
      const lanes = document.elementFromPoint(x, y)?.closest('.k-lanes')
      const l = lanes?.getBoundingClientRect()
      const dy = !l ? 0 : y < l.top + EDGE / 2 ? -8 : y > l.bottom - EDGE / 2 ? 8 : 0
      if (dx) board.current.scrollLeft += dx
      if (lanes && dy) lanes.scrollTop += dy
      if (dx || dy) update()
      frame = requestAnimationFrame(autoScroll)
    }

    const begin = () => {
      const r = card.getBoundingClientRect()
      ghost = card.cloneNode(true) as HTMLElement
      ghost.removeAttribute('data-task')
      ghost.classList.add('ghost')
      Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` })
      document.body.append(ghost)
      document.body.classList.add('dragging-card')
      setDrag({ id, over: null })
      update()
      frame = requestAnimationFrame(autoScroll)
    }
    const timer = mouse ? undefined : setTimeout(begin, HOLD)

    const end = () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      events.abort()
      ghost?.remove()
      document.body.classList.remove('dragging-card')
      setDrag(null)
      cleanup.current = null
    }

    const events = new AbortController()
    const on = <K extends keyof WindowEventMap>(type: K, fn: (ev: WindowEventMap[K]) => void, options?: AddEventListenerOptions) => window.addEventListener(type, fn, { signal: events.signal, ...options })

    on('pointermove', (ev) => {
      if (ev.pointerId !== e.pointerId) return
      x = ev.clientX
      y = ev.clientY
      if (ghost) return update()
      if (Math.hypot(x - start.x, y - start.y) < 6) return
      if (mouse) begin()
      else end() // moveu antes de segurar: é rolagem normal
    })
    on('pointerup', (ev) => {
      if (ev.pointerId !== e.pointerId) return
      if (ghost) {
        // o clique que vem depois de soltar não deve abrir a tarefa
        const block = (c: Event) => { c.preventDefault(); c.stopPropagation() }
        window.addEventListener('click', block, { capture: true, once: true })
        setTimeout(() => window.removeEventListener('click', block, true), 0)
        if (over) onMove(id, over)
      }
      end()
    })
    on('pointercancel', end)
    on('blur', end)
    on('keydown', (ev) => { if (ev.key === 'Escape') end() })
    on('touchmove', (ev) => { if (ghost) ev.preventDefault() }, { passive: false })
    on('contextmenu', (ev) => { if (ghost || !mouse) ev.preventDefault() })
    cleanup.current = end
  }

  return [drag, startDrag]
}
