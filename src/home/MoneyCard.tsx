import Line from '../components/Line'
import PageIcon from '../components/PageIcon'
import { useHomeFinance } from '../finance/calc'
import { THIS_MONTH, TODAY, monthShort, monthTitle } from '../shared/dates'
import { money } from '../shared/money'
import { nearDay } from './rules'

// Financeiro na Início: saldo do mês, 6 meses de entradas e saídas e a próxima conta, sobre um arrozal na chuva
export default function MoneyCard({ onOpen }: { onOpen: () => void }) {
  const { result: data } = useHomeFinance(THIS_MONTH)
  const months = data?.months ?? []
  const top = Math.max(1, ...months.flatMap((m) => [m.ins, m.outs]))
  const value = (cents?: number) => (cents === undefined ? '…' : money(cents))
  const bar = (cents: number) => ({ height: `${(cents / top) * 100}%` })
  return (
    <section className="hq-fin a-dinheiro">
      <header>
        <h2><PageIcon page="financeiro" size={36} />Financeiro</h2>
        <button onClick={onOpen} aria-label="Abrir o Financeiro">{monthTitle(THIS_MONTH)}<Line name="seta" size={17} /></button>
      </header>
      <div className="fin-body">
        <div className="fin-sum">
          <b>{value(data?.balance)}</b><small>Saldo do mês</small>
          <div><p><strong>{value(data?.ins)}</strong><small><i className="in" />Entradas</small></p><p><strong>{value(data?.outs)}</strong><small><i />Saídas</small></p></div>
        </div>
        <div className="fin-bars">{months.map(({ month, ins, outs }) => (
          <div key={month} title={`Entradas ${money(ins)}, saídas ${money(outs)}`}><span><i className="in" style={bar(ins)} /><i style={bar(outs)} /></span><small>{monthShort(month)}</small></div>
        ))}</div>
      </div>
      <footer>{!data ? '' : data.next ? <>A pagar: <span>{data.next.title}</span> · {nearDay(TODAY, data.next.date)} · {money(data.next.amount)}</> : 'Nada a pagar neste mês'}</footer>
    </section>
  )
}
