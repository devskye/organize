import { useState } from 'react'
import Line from '../components/Line'
import { useHomeFinance } from '../finance/calc'
import { THIS_MONTH, TODAY, monthShort, monthTitle } from '../shared/dates'
import { money } from '../shared/money'
import type { Due } from '../types'
import { nearDay } from './rules'

function NextBill({ bill, hidden }: { bill: Due | null; hidden: boolean }) {
  if (!bill) return <>Nada a pagar neste mês</>
  return (
    <>
      <img className="fin-bill-icon" src="/icones/poeirinha-conta.png" width={16} height={16} alt="" draggable={false} />
      <span className="fin-bill-text"><b>Próxima conta:</b><span title={`${bill.title} · ${nearDay(TODAY, bill.date)}`}>{bill.title} · {nearDay(TODAY, bill.date)}</span></span>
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
          <h2><img className="fin-title-icon" src="/icones/financeiro.webp" alt="" width={26} height={26} draggable={false} />Financeiro</h2>
          <button onClick={onOpen} aria-label="Abrir o Financeiro">{monthTitle(month)}<Line name="seta" size={15} /></button>
        </header>
        <div className="fin-sum">
          <button onClick={() => setHidden(!hidden)} aria-label={hidden ? 'Mostrar valores' : 'Ocultar valores'}>
            Saldo do mês <Line name={hidden ? 'olhoFechado' : 'olho'} size={19} />
          </button>
          <b aria-live="polite">{value(balance)}</b>
        </div>
        <div className="fin-art" aria-hidden="true">
          <img className="fin-art-day" src="/art/financeiro-guarda-chuva.webp" alt="" width={1024} height={1024} />
          <img className="fin-art-night" src="/art/financeiro-guarda-chuva-noite.webp" alt="" width={1024} height={1024} />
        </div>
      </div>
      <div className="fin-body">
        <div className="fin-totals">
          <p className="in"><span className="fin-stat-icon"><img src="/icones/financeiro-entrada.webp" alt="" width={20} height={20} /></span>Entradas<strong>{value(totals?.ins)}</strong></p>
          <p><span className="fin-stat-icon"><img src="/icones/financeiro-saida.webp" alt="" width={20} height={20} /></span>Saídas<strong>{value(totals?.outs)}</strong></p>
        </div>
        <div className="fin-bars" role="group" aria-label="Entradas e saídas dos últimos seis meses">
          {months.map(({ month: key, ins, outs }) => (
            <button key={key} aria-pressed={key === month} onClick={() => select(key)}
              aria-label={monthTitle(key)} title={hidden ? undefined : `Entradas ${money(ins)}, saídas ${money(outs)}`}>
              <span className="fin-bar-pair" aria-hidden="true">{!hidden && <><i className="fin-bar in" style={bar(ins)}>{ins > 0 && <span className="fin-sprout" />}</i><i className="fin-bar out" style={bar(outs)} /></>}</span>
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
