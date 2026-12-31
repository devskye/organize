import Select from '../components/Select'
import useForm from '../components/useForm'
import Modal, { type Remove } from '../components/Modal'
import DateField from '../components/DateField'
import { REPEATS, TYPES } from './rules'
import { dateShort, TODAY } from '../shared/dates'
import type { AgendaEvent, Draft, Occurrence } from '../types'

const EMPTY = { title: '', type: 'pessoal', time: '', end: '', repeat: '', place: '', notes: '' }
const oneHourLater = (t: string) => (t < '23:00' ? `${String(Number(t.slice(0, 2)) + 1).padStart(2, '0')}${t.slice(2)}` : '')

interface Props {
  event: Partial<Occurrence>; onSave: (event: AgendaEvent) => void; onDelete?: (id: string) => void
  onSkip?: (id: string, date: string) => void; onEnd?: (id: string, date: string) => void; onClose: () => void
}

// `event` com id = editar; sem id = compromisso novo. `event.on` é o dia que foi clicado.
export default function EventModal({ event, onSave, onDelete, onSkip, onEnd, onClose }: Props) {
  const { on, ...start } = event
  const { id } = start
  const [form, set, setForm] = useForm<Draft<AgendaEvent>>({ ...EMPTY, date: TODAY, ...start })
  const wrongEnd = !!form.time && !!form.end && form.end <= form.time

  // mudar o dia ou a repetição recomeça a série, então os dias pulados deixam de valer
  const submit = () => {
    const same = form.date === start.date && form.repeat === (start.repeat ?? '')
    onSave({
      ...form, id: id ?? crypto.randomUUID(), title: form.title.trim(), place: form.place.trim(), notes: form.notes.trim(),
      end: form.time ? form.end : '', skip: same ? form.skip : undefined, until: same ? form.until : undefined,
    })
  }

  const remove: Remove | undefined = !id ? undefined
    : start.repeat && on
      ? [[`Só ${dateShort(on)}`, () => onSkip?.(id, on)], ['Deste em diante', () => onEnd?.(id, on)], ['Tudo', () => onDelete?.(id)]]
      : [['Excluir mesmo', () => onDelete?.(id)]]

  return (
    <Modal title={id ? 'Editar compromisso' : 'Novo compromisso'} onClose={onClose} onSubmit={submit}
      canSave={!!form.title.trim() && !wrongEnd} remove={remove}>
      <div className="tm-box">
        <input className="tm-name" data-focus value={form.title} onChange={(e) => set('title', e.target.value)}
          placeholder="O que é? Ex.: Dentista" aria-label="Compromisso" maxLength={80} />
        <input className="tm-text" value={form.place} onChange={(e) => set('place', e.target.value)} placeholder="Onde (opcional)" aria-label="Onde" maxLength={80} />
      </div>

      <div className="tm-box">
        <div className="tm-row">{form.repeat ? 'Primeira vez em' : 'Dia'}<DateField label="Dia" value={form.date} onChange={(v) => set('date', v)} /></div>
        <label className="tm-row">Tem horário
          <input type="checkbox" role="switch" className="tm-switch" checked={!!form.time}
            onChange={(e) => setForm((f) => ({ ...f, time: e.target.checked ? '09:00' : '', end: e.target.checked ? '10:00' : '' }))} />
        </label>
        {form.time && (
          <div className="tm-row">Das
            <span className="ev-times">
              <input type="time" required aria-label="Começa às" value={form.time}
                onChange={(e) => { const v = e.target.value; if (v) setForm((f) => ({ ...f, time: v, end: f.end && f.end <= v ? oneHourLater(v) : f.end })) }} />
              às
              <input type="time" aria-label="Termina às (opcional)" value={form.end} onChange={(e) => set('end', e.target.value)} />
            </span>
          </div>
        )}
        {wrongEnd && <p className="tm-hint" role="alert">O fim precisa ser depois do começo.</p>}
        <div className="tm-row">Repete<Select label="Repete" value={form.repeat} onChange={(v) => set('repeat', v)} options={REPEATS} /></div>
        {id && start.repeat && <p className="tm-hint">O que você mudar aqui vale para todas as repetições.</p>}
      </div>

      <h3>Tipo</h3>
      <div className="tm-box chips" role="group" aria-label="Tipo">
        {Object.entries(TYPES).map(([type, [name, color]]) => (
          <button type="button" key={type} aria-pressed={form.type === type} onClick={() => set('type', type)}><i className="ev-dot" style={{ background: color }} />{name}</button>
        ))}
      </div>

      <div className="tm-box">
        <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Notas (opcional)" aria-label="Notas" />
      </div>
    </Modal>
  )
}
