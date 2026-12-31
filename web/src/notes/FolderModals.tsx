import Line from '../components/Line'
import Modal, { Icons } from '../components/Modal'
import { FOLDER_COLORS, FOLDER_ICONS, siteOf, sorted, titleOf } from './rules'
import useForm from '../components/useForm'
import type { Draft, Folder, Note } from '../types'

const dateOf = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })

interface ViewProps {
  folder: Folder; notes: Note[]; onAdd: () => void; onOpen: (note: Note) => void; onPin: (id: string) => void; onEdit: () => void; onClose: () => void
}

// Janela com o que está guardado na pasta
export function FolderView({ folder, notes, onAdd, onOpen, onPin, onEdit, onClose }: ViewProps) {
  const list = sorted(notes)
  return (
    <Modal title={folder.name} onClose={onClose} onSubmit={onAdd} canSave saveLabel="Adicionar" backLabel="Fechar">
      {list.length > 0 ? (
        <div className="tm-box">
          {list.map((n) => (
            <div className="fd-item" key={n.id}>
              <button type="button" className="fd-open" onClick={() => onOpen(n)}>
                <b>{titleOf(n)}</b>
                <small>{n.text && n.text !== titleOf(n) ? n.text.split('\n').join(', ') : dateOf(n.changed)}</small>
              </button>
              {n.url && <a href={n.url} target="_blank" rel="noopener noreferrer" title={n.url} aria-label={`Abrir ${siteOf(n.url)}`}><Line name="link" size={16} /></a>}
              <button type="button" className="fd-pin" aria-pressed={n.pinned} aria-label={`Fixar: ${titleOf(n)}`} title={n.pinned ? 'Desafixar' : 'Fixar no topo'} onClick={() => onPin(n.id)}><Line name="fixar" size={16} /></button>
            </div>
          ))}
        </div>
      ) : <div className="tm-box fd-empty"><b>Esta pasta está vazia</b><p>Adicione notas, ideias ou links aqui dentro.</p></div>}
      {folder.custom && <button type="button" className="fd-edit" onClick={onEdit}>Editar pasta</button>}
    </Modal>
  )
}

interface FormProps { folder: Partial<Folder>; count: number; onSave: (folder: Folder) => void; onDelete: (id: string) => void; onClose: () => void }

// Criar ou editar uma pasta sua
export function FolderForm({ folder, count, onSave, onDelete, onClose }: FormProps) {
  const { id } = folder
  const [form, set] = useForm<Draft<Folder>>({ name: '', icon: 'etiqueta', color: 'lilas', custom: true, ...folder })
  return (
    <Modal title={id ? 'Editar pasta' : 'Nova pasta'} onClose={onClose} canSave={!!form.name.trim()}
      onSubmit={() => onSave({ ...form, id: id ?? crypto.randomUUID(), name: form.name.trim() })}
      remove={id ? [['Excluir mesmo', () => onDelete(id)]] : undefined}>
      <div className="tm-box">
        <input className="tm-name" data-focus value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Nome da pasta" aria-label="Nome da pasta" maxLength={24} />
        <Icons value={form.icon} onChange={(v) => set('icon', v)} options={FOLDER_ICONS} />
        <div className="tm-row">Cor
          <div className="hb-colors fd-colors" role="group" aria-label="Cor">
            {FOLDER_COLORS.map(([color, label]) => <button type="button" className={`fc-${color}`} key={color} aria-label={label} title={label} aria-pressed={form.color === color} onClick={() => set('color', color)} />)}
          </div>
        </div>
      </div>
      {id && count > 0 && <p className="tm-hint">Se você excluir a pasta, o que está dentro dela vai para Notas.</p>}
    </Modal>
  )
}
