import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Options } from '../types'

const ITEM = 32 // altura de cada opção, igual à do CSS
const PAD = 5

// Select próprio: <Select label="Status" value={v} onChange={setV} options={[['todo', 'Falta fazer'], ...]} />
// A lista usa popover, então não é cortada por janelas nem por áreas com rolagem.
interface Props<T extends string> { label: string; value: T; onChange: (value: T) => void; options: Options<T> }

export default function Select<T extends string>({ label, value, onChange, options }: Props<T>) {
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const selected = Math.max(0, options.findIndex(([v]) => v === value))

  // posiciona logo abaixo do botão (ou acima, se faltar espaço)
  const place = () => {
    const b = button.current!.getBoundingClientRect()
    const height = options.length * ITEM + PAD * 2
    const below = b.bottom + 6 + height <= window.innerHeight
    Object.assign(list.current!.style, {
      top: `${below ? b.bottom + 6 : Math.max(8, b.top - 6 - height)}px`,
      right: `${document.documentElement.clientWidth - b.right}px`,
      minWidth: `${b.width}px`,
    })
  }

  // rolar a página fecha a lista, para ela não ficar solta
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!list.current?.contains(e.target as Node)) list.current?.hidePopover() }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  const choose = (i: number) => {
    onChange(options[i][0])
    list.current?.hidePopover()
    button.current?.focus()
  }

  const key = (e: KeyboardEvent) => {
    const last = options.length - 1
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        list.current?.showPopover()
      }
      return
    }
    const to = ({ ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last } as Record<string, number | undefined>)[e.key]
    if (to !== undefined) {
      e.preventDefault()
      setActive(to)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      choose(active)
    } else if (e.key === 'Escape') {
      e.preventDefault() // fecha só a lista, não a janela em que ela está
      list.current?.hidePopover()
    } else if (e.key === 'Tab') {
      list.current?.hidePopover()
    } else if (e.key.length === 1) {
      const i = options.findIndex(([, text]) => text.toLowerCase().startsWith(e.key.toLowerCase()))
      if (i >= 0) setActive(i)
    }
  }

  return (
    <div className="sel">
      <button
        type="button" ref={button} className="sel-btn" popoverTarget={id} onKeyDown={key}
        role="combobox" aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
      >
        {options[selected][1]}
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 4.500l3 3 3-3" /></svg>
      </button>
      <ul
        ref={list} id={id} popover="auto" className="sel-list" role="listbox" aria-label={label}
        onBeforeToggle={(e) => { if (e.newState === 'open') { place(); setActive(selected) } }}
        onToggle={(e) => setOpen(e.newState === 'open')}
      >
        {options.map(([v, text], i) => (
          <li
            key={v} id={`${id}-${i}`} role="option" aria-selected={i === selected}
            className={i === active ? 'active' : ''}
            onPointerEnter={() => setActive(i)} onClick={() => choose(i)}
          >
            {text}
            {i === selected && <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.500 6.500L5 9l4.500-5.500" /></svg>}
          </li>
        ))}
      </ul>
    </div>
  )
}
