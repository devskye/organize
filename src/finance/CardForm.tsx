import Modal from '../components/Modal'
import Select from '../components/Select'
import useForm from '../components/useForm'
import { Name, confirmRemove, newId, type FormProps } from './fields'
import type { Card, Draft, Options } from '../types'

const COLORS: Options = [['purple', 'Roxo'], ['gray', 'Cinza'], ['black', 'Preto'], ['green', 'Verde'], ['orange', 'Laranja'], ['blue', 'Azul']]

export default function CardForm({ card, onSave, onDelete, onClose }: FormProps<Card> & { card: Partial<Card> }) {
  const [form, set] = useForm<Draft<Card>>({ name: '', tag: '', color: 'purple', close: 25, due: 2, ...card })
  const day = (field: 'close' | 'due', label: string) => (
    <label className="tm-row">{label}
      <input type="number" min="1" max="31" required value={form[field] || ''} onChange={(e) => set(field, Math.min(31, Math.floor(Number(e.target.value))))} />
    </label>
  )
  return (
    <Modal title={card.id ? 'Editar cartão' : 'Novo cartão'} onClose={onClose} canSave={!!form.name.trim() && form.close >= 1 && form.due >= 1}
      onSubmit={() => onSave({ ...form, id: form.id ?? newId(), name: form.name.trim(), tag: form.tag.trim() })}
      remove={confirmRemove(card.id, onDelete)}>
      <div className="tm-box">
        <Name form={form} set={set} placeholder="Nome do cartão" />
        <input className="tm-text" value={form.tag} onChange={(e) => set('tag', e.target.value)} placeholder="Apelido, ex.: Pessoal (opcional)" aria-label="Apelido" maxLength={20} />
      </div>
      <div className="tm-box">
        {day('close', 'Dia em que a fatura fecha')}
        {day('due', 'Dia do vencimento')}
        <div className="tm-row">Cor <Select label="Cor" value={form.color} onChange={(v) => set('color', v)} options={COLORS} /></div>
      </div>
      <p className="tm-hint">Não precisa de número nem senha do cartão.{card.id && ' Ao excluir, as compras continuam nos lançamentos.'}</p>
    </Modal>
  )
}
