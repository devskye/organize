import { useState } from 'react'
import DateField from '../components/DateField'
import Line from '../components/Line'
import Modal, { Choice, Money, type Remove } from '../components/Modal'
import Select from '../components/Select'
import useForm from '../components/useForm'
import { THIS_MONTH, TODAY, dateShort, monthName } from '../shared/dates'
import CardForm from './CardForm'
import CategoryForm from './CategoryForm'
import { confirmRemove, newId, type FormProps } from './fields'
import { useBillOf } from './calc'
import type { Card, Category, Draft, Entry, Finance } from '../types'

// `entry` com id = editar. `month` é o mês aberto (vale para "já paguei" e para encerrar repetição).
interface EntryProps extends FormProps<Entry> {
  entry: Partial<Entry>; month: string; data: Finance
  onEnd?: (id: string, month: string) => void; onNewCategory: (category: Category) => void; onNewCard: (card: Card) => void
}
export default function EntryForm({ entry, month, data, onSave, onDelete, onEnd, onNewCategory, onNewCard, onClose }: EntryProps) {
  const { id } = entry
  const [form, set] = useForm<Draft<Entry>>({
    type: 'out', title: '', amount: 0, category: '', cardId: '', times: 1, paid: [], end: '',
    date: month === THIS_MONTH ? TODAY : `${month}-01`, ...entry,
  })
  const [repeat, setRepeat] = useState<'once' | 'monthly' | 'parts'>(form.times === 1 ? 'once' : form.times === 0 ? 'monthly' : 'parts')
  const [parts, setParts] = useState(form.times > 1 ? form.times : 2)
  const [addingCard, setAddingCard] = useState(false) // janela "Novo cartão" por cima desta
  const [creating, setCreating] = useState(false) // janela "Nova categoria" por cima desta
  const [paid, setPaid] = useState(form.paid.includes(month))
  const out = form.type === 'out'
  const card = data.cards.find((c) => c.id === form.cardId)
  const { result: bill } = useBillOf(out && card ? card.id : '', form.date) // em que fatura esta compra cai
  const first = form.date.slice(0, 7)
  const repeating = !!id && entry.times !== 1

  const submit = () => {
    const times = { once: 1, monthly: 0, parts }[repeat]
    const target = repeating && times !== 1 ? month : first
    const others = times === 1 || !id ? [] : form.paid.filter((m) => m !== target)
    const cardId = out ? form.cardId : ''
    onSave({
      ...form, id: id ?? newId(), title: form.title.trim(), times, cardId,
      end: times === 0 ? form.end : '',
      paid: cardId ? form.paid : paid ? [...others, target] : others,
    })
  }

  const remove: Remove | undefined = id && repeating && first < month
    ? [[`De ${monthName(month).toLowerCase()} em diante`, () => onEnd?.(id, month)], ['Tudo', () => onDelete?.(id)]]
    : confirmRemove(id, onDelete)

  return (
    <>
    <Modal title={id ? 'Editar lançamento' : 'Novo lançamento'} onClose={onClose} onSubmit={submit}
      canSave={!!form.title.trim() && form.amount > 0 && parts >= 2} remove={remove}>
      <Choice label="Tipo" options={[['out', 'Saída'], ['in', 'Entrada']]} value={form.type}
        onChange={(v) => { set('type', v); set('category', '') }} />
      <div className="tm-box">
        <Money data-focus className="tm-money" label="Valor" value={form.amount} onChange={(v) => set('amount', v)} />
        <input className="tm-name" value={form.title} onChange={(e) => set('title', e.target.value)}
          placeholder={out ? 'Com o que foi? Ex.: mercado' : 'De onde veio? Ex.: salário'} aria-label="Descrição" maxLength={80} />
      </div>
      <h3>Categoria</h3>
      <div className="tm-box chips" role="group" aria-label="Categoria">
        {data.categories.filter((c) => c.type === form.type).map((c) => (
          <button type="button" key={c.id} aria-pressed={form.category === c.id} onClick={() => set('category', form.category === c.id ? '' : c.id)}><Line name={c.icon} size={16} />{c.name}</button>
        ))}
        <button type="button" className="chip-new" onClick={() => setCreating(true)}><Line name="mais" size={14} />Nova</button>
      </div>
      <div className="tm-box">
        {out && (
          <div className="tm-row">Pagar com
            <Select label="Pagar com" value={form.cardId} onChange={(v) => (v === 'new' ? setAddingCard(true) : set('cardId', v))}
              options={[['', 'Conta ou dinheiro'] as const, ...data.cards.map((c) => [c.id, c.name] as const), ['new', 'Novo cartão…'] as const]} />
          </div>
        )}
        <div className="tm-row">{repeat === 'once' ? 'Dia' : 'Primeira vez em'}
          <DateField label={repeat === 'once' ? 'Dia' : 'Primeira vez em'} value={form.date} onChange={(v) => set('date', v)} />
        </div>
        <div className="tm-period">Repete
          <Choice label="Repete" options={[['once', 'Não'], ['monthly', 'Todo mês'], ['parts', 'Parcelado']]} value={repeat} onChange={setRepeat} />
        </div>
        {repeat === 'parts' && (
          <label className="tm-row">Número de parcelas
            <input type="number" min="2" max="120" required value={parts || ''} onChange={(e) => setParts(Math.min(120, Math.floor(Number(e.target.value))))} />
          </label>
        )}
        {!card || !out ? (
          <label className="tm-row">{out ? 'Já paguei' : 'Já recebi'}{repeating && ` em ${monthName(month).toLowerCase()}`}
            <input type="checkbox" role="switch" className="tm-switch" checked={paid} onChange={(e) => setPaid(e.target.checked)} />
          </label>
        ) : <p className="tm-hint">Vai para a fatura {bill && `de ${monthName(bill.month).toLowerCase()} `}do {card.name}{bill && `, que vence ${dateShort(bill.dueDate)}`}{repeat !== 'once' && ' As próximas vão para as faturas seguintes.'}</p>}
      </div>
      {repeat === 'parts' && <p className="tm-hint">O valor acima é o de cada parcela.</p>}
      {repeating && <p className="tm-hint">Mudar nome, valor ou categoria vale para todos os meses.</p>}
    </Modal>
    {addingCard && (
      <CardForm card={{}} onClose={() => setAddingCard(false)}
        onSave={(c) => { onNewCard(c); set('cardId', c.id); setAddingCard(false) }} />
    )}
    {creating && (
      <CategoryForm category={{ type: form.type }} onClose={() => setCreating(false)}
        onSave={(c) => { onNewCategory(c); set('category', c.id); setCreating(false) }} />
    )}
    </>
  )
}
