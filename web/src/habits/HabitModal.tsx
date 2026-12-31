import { useState, type CSSProperties } from 'react'
import Line from '../components/Line'
import useForm from '../components/useForm'
import Modal from '../components/Modal'
import { TODAY, DAYS, WEEK } from '../shared/dates'
import { ALL_DAYS, COLORS, ICONS, WORK_DAYS } from './rules'
import type { Draft, Habit } from '../types'

const QUICK: [string, number[]][] = [['Todos os dias', ALL_DAYS], ['Dias úteis', WORK_DAYS], ['Fim de semana', [5, 6]]]

interface Props { habit: Partial<Habit>; onSave: (habit: Habit) => void; onDelete?: (id: string) => void; onClose: () => void }

// `habit` com id = editar; sem id = hábito novo
export default function HabitModal({ habit, onSave, onDelete, onClose }: Props) {
  const { id } = habit
  const [form, set] = useForm<Draft<Habit>>({ name: '', icon: 'livro', color: 'lilas', days: ALL_DAYS, time: '', done: [], start: TODAY, ...habit })
  const [hasTime, setHasTime] = useState(!!form.time)
  const toggleDay = (d: number) => set('days', form.days.includes(d) ? form.days.filter((x) => x !== d) : [...form.days, d].sort())
  const submit = () => onSave({ ...form, id: id ?? crypto.randomUUID(), name: form.name.trim(), time: hasTime ? form.time : '' })

  return (
    <Modal title={id ? 'Editar hábito' : 'Novo hábito'} onClose={onClose} onSubmit={submit} canSave={!!form.name.trim() && form.days.length > 0}
      remove={id ? [['Excluir mesmo', () => onDelete?.(id)]] : undefined}>
      <div className="tm-box">
        <input className="tm-name hb-title" data-focus value={form.name} onChange={(e) => set('name', e.target.value)}
          placeholder="Nome do hábito" aria-label="Nome do hábito" maxLength={60} />
      </div>

      <div className="tm-box">
        <div className="tm-period">Ícone
          <div className="hb-icons" role="group" aria-label="Ícone">
            {ICONS.map(([name, label]) => (
              <button type="button" key={name} aria-label={label} title={label} aria-pressed={form.icon === name} onClick={() => set('icon', name)}>
                <Line name={name} size={18} />
              </button>
            ))}
          </div>
        </div>
        <div className="tm-row">Cor
          <div className="hb-colors" role="group" aria-label="Cor">
            {Object.entries(COLORS).map(([name, [label, color]]) => (
              <button type="button" key={name} aria-label={label} title={label} aria-pressed={form.color === name}
                style={{ '--c': color } as CSSProperties} onClick={() => set('color', name)} />
            ))}
          </div>
        </div>
      </div>

      <div className="tm-box">
        <div className="tm-period">Repete em
          <div className="hb-days" role="group" aria-label="Dias da semana">
            {WEEK.map((label, d) => (
              <button type="button" key={label} aria-label={DAYS[d].toLowerCase()} aria-pressed={form.days.includes(d)} onClick={() => toggleDay(d)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="tm-quick">
          {QUICK.map(([label, days]) => (
            <button type="button" key={label} aria-pressed={form.days.join() === days.join()} onClick={() => set('days', days)}>{label}</button>
          ))}
        </div>
        <label className="tm-row hb-line">Tem horário
          <input type="checkbox" role="switch" className="tm-switch" checked={hasTime}
            onChange={(e) => { setHasTime(e.target.checked); if (!form.time) set('time', '08:00') }} />
        </label>
        {hasTime && (
          <label className="tm-row">Horário
            <input type="time" required value={form.time} onChange={(e) => set('time', e.target.value)} />
          </label>
        )}
      </div>
    </Modal>
  )
}
