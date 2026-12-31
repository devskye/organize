// Peças que as janelas do Financeiro têm em comum
import type { Remove } from '../components/Modal'

export interface FormProps<T> { onSave: (item: T) => void; onDelete?: (id: string) => void; onClose: () => void }
export const newId = () => crypto.randomUUID()
export const confirmRemove = (id: string | undefined, onDelete?: (id: string) => void): Remove | undefined => (id && onDelete ? [['Excluir mesmo', () => onDelete(id)]] : undefined)
export const Name = ({ form, set, placeholder }: { form: { name: string }; set: (field: 'name', value: string) => void; placeholder: string }) => (
  <input data-focus className="tm-name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder={placeholder} aria-label="Nome" maxLength={60} />
)
