import Line from '../components/Line'
import { dateShort, monthName } from '../shared/dates'
import { money } from '../shared/money'
import { Waiting } from './Blank'
import EntryRow from './EntryRow'
import { useBill } from './calc'
import type { Edit, Open, OpenBill, Pay } from './modals'
import type { Card, Finance } from '../types'

// Tudo de um cartão: total, datas, meses e compras da fatura (janela "Ver fatura")
interface Props { card: Card; data: Finance; month: string; bill: OpenBill; setBill: (bill: OpenBill) => void; open: Open; edit: Edit; pay: Pay }
export default function BillPane({ card, data, month, bill, setBill, open, edit, pay }: Props) {
  const shown = bill.month
  const { result, error, retry } = useBill(card.id, shown, shown < month ? shown : month)
  if (!result) return <Waiting error={error} retry={retry} />
  const { items, total, unpaid, months } = result
  return (
    <div className="fn-bill">
      <div className="fn-bill-head">
        <div><span className="mini-label">Fatura de {monthName(shown).toLowerCase()}</span><b>{money(total)}</b></div>
        <button type="button" className="ghost-chip" onClick={() => open('card', card)}>Editar</button>
      </div>
      <p className="mini-label">Fecha todo dia {card.close} e vence {dateShort(result.dueDate)}</p>
      <div className="fn-bill-btns">
        <button type="button" className="ghost-chip" onClick={() => open('entry', { type: 'out', cardId: card.id })}><Line name="mais" size={14} />Compra</button>
        {items.length > 0 && <button type="button" className="btn ink" onClick={() => pay(items, unpaid)}>{unpaid ? 'Marcar como paga' : 'Desfazer pagamento'}</button>}
      </div>
      <div className="faturas-row">
        {months.map(({ month: m, total }) => (
          <button type="button" className={'fat' + (m === shown ? ' on' : '')} key={m} aria-pressed={m === shown} onClick={() => setBill({ cardId: card.id, month: m })}>
            {monthName(m).slice(0, 3)} {m.slice(2, 4)}<small>{money(total)}</small>
          </button>
        ))}
      </div>
      {items.map((i) => <EntryRow key={i.key} item={i} data={data} edit={edit} pay={pay} />)}
      {!items.length && <p className="fn-none">Nenhuma compra nesta fatura.</p>}
    </div>
  )
}
