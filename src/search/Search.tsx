import { useMemo, useState, type KeyboardEvent } from 'react'
import { useConta } from '../api/context'
import Line from '../components/Line'
import Modal from '../components/Modal'
import OpenHit from './OpenHit'
import { search, type Hit } from './rules'

const FEW = 5 // quantos de cada grupo aparecem antes do "Ver mais"

// Busca do topo: clicar em um resultado abre ele ali mesmo, para ver ou editar
export default function Search({ onClose }: { onClose: () => void }) {
  const { data } = useConta()
  const [text, setText] = useState('')
  const [whole, setWhole] = useState<string[]>([]) // grupos mostrados inteiros
  const [hit, setHit] = useState<Hit | null>(null)
  const found = useMemo(() => search(data, text), [data, text])
  const count = found.reduce((total, [, hits]) => total + hits.length, 0)

  // setas andam pelos resultados; Enter no campo abre o primeiro
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const field = e.target instanceof HTMLInputElement
    if (field && e.key === 'Enter') { e.preventDefault(); if (found[0]) setHit(found[0][1][0]) }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const stops = [...e.currentTarget.querySelectorAll<HTMLElement>('input, .fn-open')]
    stops[stops.indexOf(e.target as HTMLElement) + (e.key === 'ArrowDown' ? 1 : -1)]?.focus()
  }

  if (hit) return <OpenHit hit={hit} onClose={onClose} />
  return (
    <Modal title="Buscar" onClose={onClose} onSubmit={onClose} canSave saveLabel="Fechar" backLabel="">
      <div className="search" onKeyDown={onKeyDown}>
        <label className="fn-search"><Line name="busca" size={17} />
          <input data-focus type="search" placeholder="Tarefa, nota, compromisso, gasto…" aria-label="Buscar em tudo" value={text} maxLength={100}
            onChange={(e) => { setText(e.target.value); setWhole([]) }} />
        </label>
        <p className="sr-count" role="status">{text.trim() && (count ? `${count} ${count === 1 ? 'resultado' : 'resultados'}` : 'Nada encontrado. Tente outra palavra.')}</p>
        {found.map(([name, hits]) => (
          <section key={name}>
            <h3>{name}</h3>
            <div className="tm-box">
              {(whole.includes(name) ? hits : hits.slice(0, FEW)).map((h) => (
                <button type="button" className="fn-open" key={h.item.id} onClick={() => setHit(h)}>
                  <span className="li-ico"><Line name={h.icon} size={17} /></span>
                  <span className="fn-text"><b>{h.title}</b><small>{h.detail}</small></span>
                </button>
              ))}
              {hits.length > FEW && !whole.includes(name) && <button type="button" className="sr-more" onClick={() => setWhole([...whole, name])}>Ver mais {hits.length - FEW}</button>}
            </div>
          </section>
        ))}
      </div>
    </Modal>
  )
}
