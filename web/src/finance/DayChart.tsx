import { monthShort } from '../shared/dates'
import { money } from '../shared/money'
import type { FinanceMonth } from '../types'

// Entradas e saídas dia a dia, com 3 linhas de valor "redondas"
export default function DayChart({ days, step, month }: Pick<FinanceMonth, 'days' | 'step'> & { month: string }) {
  const height = (v: number) => (v ? `max(3px, ${(v / (step * 3)) * 100}%)` : 0)
  return (
    <>
      <div className="chart-legend"><span><i className="dot green" />Entradas</span><span><i className="dot gold" />Saídas</span></div>
      <div className="fn-chart">
        <div className="fn-axis" aria-hidden="true">{[3, 2, 1, 0].map((n) => <span key={n}>{money(step * n).replace(',00', '')}</span>)}</div>
        <div className="fn-bars">
          {days.map(({ day, ins, outs }) => {
            const text = `${day} de ${monthShort(month)}: entrou ${money(ins)}, saiu ${money(outs)}`
            return (
              <div key={day} title={text} role="img" aria-label={text}>
                <span><i className="in" style={{ height: height(ins) }} /><i style={{ height: height(outs) }} /></span>
                <small aria-hidden="true">{day % 5 === 1 ? day : ''}</small>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
