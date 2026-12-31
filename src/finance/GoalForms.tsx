import { useState } from 'react'
import Modal, { Choice, Icons, Money } from '../components/Modal'
import useForm from '../components/useForm'
import { money } from '../shared/money'
import { Name, confirmRemove, newId, type FormProps } from './fields'
import type { Draft, Goal, Options } from '../types'

const GOAL_ICONS: Options = [
  ['metas', 'Alvo'], ['reserva', 'Reserva'], ['viagem', 'Viagem'], ['casa', 'Casa'],
  ['carro', 'Carro'], ['computador', 'Computador'], ['estudo', 'Estudo'], ['anel', 'Casamento'],
]

export function GoalForm({ goal, onSave, onDelete, onClose }: FormProps<Goal> & { goal: Partial<Goal> }) {
  const [form, set] = useForm<Draft<Goal>>({ icon: 'metas', name: '', target: 0, saved: 0, ...goal })
  return (
    <Modal title={goal.id ? 'Editar meta' : 'Nova meta'} onClose={onClose} canSave={!!form.name.trim() && form.target > 0}
      onSubmit={() => onSave({ ...form, id: form.id ?? newId(), name: form.name.trim() })}
      remove={confirmRemove(goal.id, onDelete)}>
      <div className="tm-box">
        <Name form={form} set={set} placeholder="Ex.: reserva de emergência" />
        <Icons value={form.icon} onChange={(v) => set('icon', v)} options={GOAL_ICONS} />
        <label className="tm-row">Quanto quero juntar <Money className="tm-side" label="Quanto quero juntar" value={form.target} onChange={(v) => set('target', v)} /></label>
        <label className="tm-row">Já tenho guardado <Money className="tm-side" label="Já tenho guardado" value={form.saved} onChange={(v) => set('saved', v)} /></label>
      </div>
    </Modal>
  )
}

// Guardar ou retirar dinheiro de uma meta
export function DepositForm({ goal, onSave, onDelete, onEdit, onClose }: FormProps<Goal> & { goal: Goal; onEdit: () => void }) {
  const [take, setTake] = useState(false)
  const [amount, setAmount] = useState(0)
  return (
    <Modal title={goal.name} onClose={onClose} canSave={amount > 0 && (!take || amount <= goal.saved)} saveLabel={take ? 'Retirar' : 'Guardar'}
      onSubmit={() => onSave({ ...goal, saved: goal.saved + (take ? -amount : amount) })} remove={confirmRemove(goal.id, onDelete)}>
      <Choice label="Movimento" options={[[false, 'Guardar'], [true, 'Retirar']]} value={take} onChange={setTake} />
      <div className="tm-box"><Money data-focus className="tm-money" label="Valor" value={amount} onChange={setAmount} /></div>
      <p className="tm-hint">Isso muda só a meta. O saldo do mês continua igual.</p>
      <div className="fn-found"><span>{money(goal.saved)} de {money(goal.target)}</span><button type="button" onClick={onEdit}>Editar meta</button></div>
    </Modal>
  )
}
