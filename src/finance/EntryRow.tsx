import Line from '../components/Line'
import { dateShort } from '../shared/dates'
import { money } from '../shared/money'
import { categoryOf } from './rules'
import type { Edit, Pay } from './modals'
import type { Finance, MonthEntry } from '../types'

// Linha de um lançamento: clicar abre para editar, a bolinha marca como pago
export default function EntryRow({ item, data, edit, pay }: { item: MonthEntry; data: Finance; edit: Edit; pay: Pay }) {
  const out = item.type === 'out'
  const category = categoryOf(data, item.category)
  const card = data.cards.find((c) => c.id === item.cardId)
  const status = card ? (item.isPaid ? 'Fatura paga' : card.name)
    : item.isPaid ? (out ? 'Pago' : 'Recebido') : item.late ? 'Atrasado' : out ? 'A pagar' : 'A receber'
  return (
    <div className="launch-item">
      <button type="button" className="fn-open" onClick={() => edit(item)}>
        <span className="li-ico"><Line name={category.icon} size={17} /></span>
        <span className="fn-text"><b>{item.title}</b><small>{dateShort(item.date)} · {category.name}{item.part && ` · ${item.part}`}{item.times === 0 && ' · todo mês'}</small></span>
        <span className="li-right"><b className={out ? 'neg' : 'pos'}>{out ? '- ' : '+ '}{money(item.amount)}</b><span className={'tag pend' + (item.late ? ' late' : item.isPaid ? ' paid' : '')}>{status}</span></span>
      </button>
      {!card && <button type="button" className="fn-check" aria-pressed={item.isPaid} aria-label={`${out ? 'Pago' : 'Recebido'}: ${item.title}`} onClick={() => pay([item], !item.isPaid)}>✓</button>}
    </div>
  )
}
