import Select from '../components/Select'
import Modal from '../components/Modal'
import useForm from '../components/useForm'
import { webAddress } from './rules'
import type { Draft, Folder, Note } from '../types'

const EMPTY: Draft<Note> = { kind: 'nota', title: '', text: '', url: '', pinned: false, changed: '' }
const HINT: Record<string, string | undefined> = { nota: 'Escreva aqui', ideia: 'Qual é a ideia?', referencia: 'Por que guardar isso?', link: 'Observação (opcional)' }

interface Props { note: Partial<Note>; folders: Folder[]; onSave: (note: Note) => void; onDelete?: (id: string) => void; onClose: () => void }

// `note` com id = editar; sem id = nova
export default function NoteModal({ note, folders, onSave, onDelete, onClose }: Props) {
  const { id } = note
  const [form, set] = useForm({ ...EMPTY, ...note })
  const hasLink = !['nota', 'ideia'].includes(form.kind) || !!note.url
  const url = hasLink ? webAddress(form.url) : ''
  const badLink = hasLink && !!form.url.trim() && !url
  const filled = form.kind === 'link' ? url : form.title.trim() || form.text.trim() || url

  const submit = () => onSave({ ...form, id: id ?? crypto.randomUUID(), title: form.title.trim(), text: form.text.trim(), url, changed: new Date().toISOString() })

  return (
    <Modal title={id ? 'Editar conteúdo' : 'Guardar no segundo cérebro'} onClose={onClose} onSubmit={submit}
      canSave={!!filled && !badLink} remove={id && onDelete ? [['Excluir mesmo', () => onDelete(id)]] : undefined}>
      <div className="tm-box">
        <input className="tm-name" data-focus value={form.title} onChange={(e) => set('title', e.target.value)}
          placeholder={form.kind === 'link' ? 'Título (opcional)' : 'Título'} aria-label="Título" maxLength={120} />
        {hasLink && (
          <input className="tm-text" inputMode="url" value={form.url} onChange={(e) => set('url', e.target.value)}
            placeholder={form.kind === 'link' ? 'Cole o link' : 'Link (opcional)'} aria-label="Link" aria-invalid={badLink} />
        )}
        <textarea className="nt-text" value={form.text} onChange={(e) => set('text', e.target.value)} placeholder={HINT[form.kind] ?? 'Escreva aqui'} aria-label="Texto" />
      </div>
      {badLink && <p className="tm-hint" role="alert">Esse link não parece certo. Ex.: site.com.br</p>}
      <div className="tm-box">
        <div className="tm-row">Pasta <Select label="Pasta" value={form.kind} onChange={(v) => set('kind', v)} options={folders.map((f) => [f.id, f.name] as const)} /></div>
        <label className="tm-row">Fixar no topo
          <input type="checkbox" role="switch" className="tm-switch" checked={form.pinned} onChange={(e) => set('pinned', e.target.checked)} />
        </label>
      </div>
    </Modal>
  )
}
