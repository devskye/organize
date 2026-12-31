import { useState } from 'react'
import Line from '../components/Line'
import Select from '../components/Select'
import useForm from '../components/useForm'
import DateField from '../components/DateField'
import Modal, { Choice } from '../components/Modal'
import { TODAY, addDays } from '../shared/dates'
import { PERIODS, PRIORITIES, PROJECTS, STATUS } from './rules'
import type { CheckItem, Draft, Task, TaskStatus } from '../types'

const EMPTY: Draft<Task> = { title: '', notes: '', checklist: [], status: 'todo', priority: 'Média', date: TODAY, period: 'Qualquer hora', project: '' }
const QUICK = (): [string, string][] => [['Hoje', TODAY], ['Amanhã', addDays(TODAY, 1)], ['+1 semana', addDays(TODAY, 7)]]
const same = (list: string[]) => list.map((x): [string, string] => [x, x])

interface Props { task: Partial<Task>; onSave: (task: Task) => void; onDelete?: (id: string) => void; onClose: () => void }

// `task` com id = editar; sem id = tarefa nova (pode já vir com a data)
export default function TaskModal({ task, onSave, onDelete, onClose }: Props) {
  const { id } = task
  const [form, set] = useForm({ ...EMPTY, date: TODAY, ...task })
  const [date, setDate] = useState(form.date ?? TODAY)
  const [hasDay, setHasDay] = useState(form.date !== null)
  const [item, setItem] = useState('')

  const withItem = (list: CheckItem[]) => (item.trim() ? [...list, { id: crypto.randomUUID(), text: item.trim(), done: false }] : list)
  const addItem = () => {
    set('checklist', withItem(form.checklist))
    setItem('')
  }
  const editItem = (itemId: string, change: Partial<CheckItem>) => set('checklist', form.checklist.map((i) => (i.id === itemId ? { ...i, ...change } : i)))

  const submit = () => onSave({
    ...form, id: id ?? crypto.randomUUID(), title: form.title.trim(), notes: form.notes.trim(),
    checklist: withItem(form.checklist), // inclui o item digitado e ainda não adicionado
    date: hasDay ? date : null,
  })

  return (
    <Modal title={id ? 'Editar tarefa' : 'Nova tarefa'} onClose={onClose} onSubmit={submit} canSave={!!form.title.trim()}
      remove={id ? [['Excluir mesmo', () => onDelete?.(id)]] : undefined}>
      <div className="tm-box">
        <input className="tm-name" data-focus value={form.title} onChange={(e) => set('title', e.target.value)}
          placeholder="Título da tarefa" aria-label="Título da tarefa" maxLength={140} />
        <textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)}
          placeholder="Notas: escreva à vontade (o Enter pula linha)" aria-label="Notas" />
      </div>

      <h3>Checklist</h3>
      <div className="tm-box">
        {form.checklist.map((i) => (
          <div className="tm-item" key={i.id}>
            <input type="checkbox" checked={i.done} onChange={(e) => editItem(i.id, { done: e.target.checked })} aria-label={`Feito: ${i.text}`} />
            <span className={i.done ? 'done' : ''}>{i.text}</span>
            <button type="button" onClick={() => set('checklist', form.checklist.filter((x) => x.id !== i.id))} aria-label={`Remover ${i.text}`}><Line name="fechar" size={14} /></button>
          </div>
        ))}
        <div className="tm-item">
          <button type="button" onClick={addItem} aria-label="Adicionar item"><Line name="mais" size={16} /></button>
          <input value={item} onChange={(e) => setItem(e.target.value)} placeholder="Adicionar item" aria-label="Novo item do checklist"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addItem() } }} />
        </div>
      </div>

      <div className="tm-box">
        <div className="tm-row">Status
          <Select label="Status" value={form.status} onChange={(v) => set('status', v)} options={Object.entries(STATUS) as [TaskStatus, string][]} />
        </div>
        <div className="tm-row">Prioridade
          <Choice label="Prioridade" options={same(PRIORITIES)} value={form.priority} onChange={(v) => set('priority', v)} />
        </div>
      </div>

      <div className="tm-box">
        <label className="tm-row">Tem dia
          <input type="checkbox" role="switch" className="tm-switch" checked={hasDay}
            onChange={(e) => setHasDay(e.target.checked)} />
        </label>
        {hasDay && (
          <>
            <div className="tm-row">Dia<DateField label="Dia" value={date} onChange={setDate} /></div>
            <div className="tm-quick">
              {QUICK().map(([label, day]) => (
                <button type="button" key={label} aria-pressed={date === day} onClick={() => setDate(day)}>{label}</button>
              ))}
            </div>
            <div className="tm-period">Período
              <Choice label="Período" options={same(PERIODS)} value={form.period} onChange={(v) => set('period', v)} />
            </div>
          </>
        )}
        <div className="tm-row">Projeto
          <Select label="Projeto" value={form.project} onChange={(v) => set('project', v)}
            options={[['', 'Nenhum'], ...same(PROJECTS)]} />
        </div>
      </div>
    </Modal>
  )
}
