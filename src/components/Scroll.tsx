import { useEffect, useLayoutEffect, useRef, type HTMLAttributes, type PointerEvent, type Ref } from 'react'

const MIN = 28 // tamanho mínimo da alça
const EDGE = 4 // respiro nas pontas

interface Props extends HTMLAttributes<HTMLDivElement> { axis?: 'x' | 'y'; ref?: Ref<HTMLDivElement> }

// Área com rolagem no visual do app: <Scroll className="lista">...</Scroll> ou <Scroll axis="x">
// A rolagem é a do navegador (roda, toque e teclado funcionam); só a barra é nossa.
// A barra fica ao lado da área, e não dentro, para não mexer no layout do conteúdo.
export default function Scroll({ axis = 'y', className = '', ref, children, ...rest }: Props) {
  const area = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const x = axis === 'x'

  // tamanhos na direção em que rola
  const measure = () => {
    const el = area.current!
    const view = x ? el.clientWidth : el.clientHeight
    const total = x ? el.scrollWidth : el.scrollHeight
    const track = view - EDGE * 2
    const thumb = Math.min(track, Math.max(MIN, (track * view) / total))
    return { el, view, max: total - view, room: track - thumb, thumb }
  }

  const update = () => {
    if (!area.current || !bar.current) return
    const { el, view, max, room, thumb } = measure()
    bar.current.hidden = max < 2 || view < MIN + EDGE * 2
    if (bar.current.hidden) return
    const at = EDGE + (Math.abs(x ? el.scrollLeft : el.scrollTop) / max) * room
    Object.assign(bar.current.style, x
      ? { left: `${el.offsetLeft}px`, top: `${el.offsetTop + el.offsetHeight}px`, width: `${thumb}px`, transform: `translate(${at}px, -100%)` }
      : { left: `${el.offsetLeft + el.offsetWidth}px`, top: `${el.offsetTop}px`, height: `${thumb}px`, transform: `translate(-100%, ${at}px)` })
  }

  useLayoutEffect(update)

  // acompanha mudanças de tamanho e de conteúdo
  useEffect(() => {
    const el = area.current!
    const size = new ResizeObserver(update)
    const watch = () => { size.observe(el); for (const child of el.children) size.observe(child) }
    const content = new MutationObserver(() => { watch(); update() })
    watch()
    content.observe(el, { childList: true, subtree: true, characterData: true })
    el.addEventListener('transitionend', update) // algo que se moveu pode ter mudado o tamanho
    return () => { size.disconnect(); content.disconnect(); el.removeEventListener('transitionend', update) }
  }, [axis])

  // arrastar a alça
  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    e.stopPropagation()
    const { el, max, room } = measure()
    const key = x ? 'scrollLeft' : 'scrollTop'
    const from = el[key]
    const start = x ? e.clientX : e.clientY
    const node = e.currentTarget
    node.setPointerCapture(e.pointerId)
    node.onpointermove = (m) => { if (room > 0) el[key] = from + (((x ? m.clientX : m.clientY) - start) / room) * max }
    node.onlostpointercapture = () => { node.onpointermove = null }
  }

  const setArea = (node: HTMLDivElement | null) => {
    area.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  return (
    <>
      <div {...rest} ref={setArea} className={`scroll ${axis} ${className}`} onScroll={update}>{children}</div>
      <div ref={bar} className={`scroll-bar ${axis}`} hidden aria-hidden="true" onPointerDown={grab}
        onWheel={(e) => area.current?.scrollBy(e.deltaX, e.deltaY)} />
    </>
  )
}
