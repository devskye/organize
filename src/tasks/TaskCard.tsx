import { useState } from 'react'
import Line from '../components/Line'
import { TODAY, addDays } from '../shared/dates'
import { STATUS } from './rules'
import type { Drag, StartDrag } from '../components/useCardDrag'
import type { Task } from '../types'

interface Props {
  t: Task; drag: Drag | null; startDrag: StartDrag; onEdit: (task: Task) => void; onToggle: (id: string) => void; onCheck: (taskId: string, itemId: string) => void
}

// Cartão de tarefa: clicar abre para editar, arrastar muda de dia ou período, a bolinha conclui
export default function TaskCard({ t, drag, startDrag, onEdit, onToggle, onCheck }: Props) {
  const [open, setOpen] = useState(false) // checklist aberto no cartão
  const done = t.status === 'done'
  return (
    <div
      className={'k-card mine' + (done ? ' done' : '') + (drag?.id === t.id ? ' moving' : '') + (drag?.over?.before === t.id ? ' before' : '')}
      data-task={t.id}
      onPointerDown={(e) => startDrag(e, t.id)}
    >
      <button className="kc-toggle" aria-pressed={done} aria-label={`Concluir: ${t.title}`} onClick={() => onToggle(t.id)}>✓</button>
      <button className="kc-open kc-title" onClick={() => onEdit(t)}>{t.title}</button>
      {t.notes && <p className="kc-desc">{t.notes}</p>}
      {t.checklist.length > 0 && (
        <div className="kc-check-area">
          <button className="kc-prog" aria-expanded={open} title="Ver checklist" onClick={() => setOpen(!open)}>
            ☰ {t.checklist.filter((i) => i.done).length} de {t.checklist.length}
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 4.500l3 3 3-3" /></svg>
          </button>
          {open && t.checklist.map((i) => (
            <label className={'kc-item' + (i.done ? ' done' : '')} key={i.id}>
              <input type="checkbox" checked={i.done} onChange={() => onCheck(t.id, i.id)} />
              <span>{i.text}</span>
            </label>
          ))}
        </div>
      )}
      <div className="tagrow">
        {done
          ? <span className="tag solid" style={{ margin: 0 }}>✔ {STATUS.done}</span>
          : <span className={'tag ' + t.status}>{t.status === 'doing' ? '◐' : '○'} {STATUS[t.status]}</span>}
        {t.date === addDays(TODAY, -1) && !done && <span className="tag date"><Line name="agenda" size={12} /> Ontem</span>}
        {t.priority === 'Alta' && !done && <span className="tag high">Prioridade alta</span>}
      </div>
      {t.project && <div className="flag">● {t.project}</div>}
    </div>
  )
}
