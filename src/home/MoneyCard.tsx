import { useState } from 'react'
import Line from '../components/Line'
import PageIcon from '../components/PageIcon'
import { useHomeFinance } from '../finance/calc'
import { THIS_MONTH, TODAY, monthShort, monthTitle } from '../shared/dates'
import { money } from '../shared/money'
import type { Due } from '../types'
import { nearDay } from './rules'

function NextBill({ bill, hidden }: { bill: Due | null; hidden: boolean }) {
  if (!bill) return <>Nada a pagar neste mês</>
  return (
    <>
      <Line name="agenda" /><b>Próxima conta</b>
      <span>{bill.title} · {nearDay(TODAY, bill.date)}</span>
      <strong>{hidden ? '••••' : money(bill.amount)}</strong>
    </>
  )
}

// O gráfico já traz os totais dos seis meses, mas só traz a próxima conta do mês atual.
function PastBill({ month, hidden }: { month: string; hidden: boolean }) {
  const { result, error, retry } = useHomeFinance(month)
  if (error) return <button onClick={retry}>Tentar carregar a conta novamente</button>
  return result ? <NextBill bill={result.next} hidden={hidden} /> : <>Carregando conta…</>
}

export default function MoneyCard({ onOpen }: { onOpen: () => void }) {
  const { result: data, error, retry } = useHomeFinance(THIS_MONTH)
  const [selected, select] = useState(THIS_MONTH)
  const [hidden, setHidden] = useState(false)
  const months = data?.months ?? []
  const past = selected !== THIS_MONTH ? months.find((m) => m.month === selected) : undefined
  const month = past?.month ?? THIS_MONTH
  const totals = past ?? data
  const balance = past ? past.ins - past.outs : data?.balance
  const top = Math.max(1, ...months.flatMap((m) => [m.ins, m.outs]))
  const value = (cents?: number) => hidden ? '••••' : cents === undefined ? '…' : money(cents)
  const bar = (cents: number) => ({ height: `${(cents / top) * 100}%` })

  return (
    <section className="hq-fin a-dinheiro" aria-label="Resumo financeiro">
      <div className="fin-top">
        <header>
          <h2><PageIcon page="financeiro" size={36} />Financeiro</h2>
          <button onClick={onOpen} aria-label="Abrir o Financeiro">{monthTitle(month)}<Line name="seta" size={15} /></button>
        </header>
        <div className="fin-sum">
          <button onClick={() => setHidden(!hidden)} aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}>
            Saldo do mês <Line name={hidden ? 'olhoFechado' : 'olho'} size={19} />
          </button>
          <b aria-live="polite">{value(balance)}</b>
        </div>
        <img className="fin-art" src="/art/chu-totoro-financeiro.webp" alt="" width={680} height={340} />
      </div>
      <div className="fin-body">
        <div className="fin-totals">
          <p className="in"><Line name="seta" />Entradas<strong>{value(totals?.ins)}</strong></p>
          <p><Line name="seta" />Saídas<strong>{value(totals?.outs)}</strong></p>
        </div>
        <div className="fin-bars" role="group" aria-label="Entradas e saídas dos últimos seis meses">
          {months.map(({ month: key, ins, outs }) => (
            <button key={key} aria-pressed={key === month} onClick={() => select(key)}
              aria-label={monthTitle(key)} title={hidden ? undefined : `Entradas ${money(ins)}, saídas ${money(outs)}`}>
              <span>{!hidden && <><i className="in" style={bar(ins)} /><i style={bar(outs)} /></>}</span>
              {monthShort(key)}
            </button>
          ))}
        </div>
      </div>
      <footer>
        {error ? <button onClick={retry}>Tentar carregar o resumo novamente</button>
          : past ? <PastBill key={month} month={month} hidden={hidden} />
          : data && <NextBill bill={data.next} hidden={hidden} />}
      </footer>
    </section>
  )
}
