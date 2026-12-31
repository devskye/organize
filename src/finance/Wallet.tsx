import type { CSSProperties } from 'react'
import Line from '../components/Line'
import Scroll from '../components/Scroll'
import { dateShort, monthName } from '../shared/dates'
import { money } from '../shared/money'
import { Blank } from './Blank'
import type { Open, OpenBill } from './modals'
import type { Finance, FinanceMonth } from '../types'

// medidas da carteira, em px
const PEEK = 52 // quanto cada cartão aparece
const OPEN = 62 // quanto o escolhido aparece a mais
const POCKET = 104 // altura do bolso da frente

interface Props { data: Finance; calc: FinanceMonth; bill: OpenBill; setBill: (bill: OpenBill) => void; open: Open; onView: () => void }

// Carteira: clicar em um cartão o puxa para cima; "Ver fatura" abre tudo dele
export default function Wallet({ data, calc, bill, setBill, open, onView }: Props) {
  const card = data.cards.find((c) => c.id === bill.cardId) ?? data.cards[0]
  if (!card) return (
    <Scroll className="fin-scroll"><Blank title="Sua carteira está vazia" action="Colocar um cartão" onClick={() => open('card')}
      art={<div className="wallet blank-wallet" aria-hidden="true"><div className="wl-back" /><div className="wl-ghost" /><div className="wl-pocket" /></div>}>
      Guarde seus cartões aqui para ver a fatura de cada um. Não precisa de número nem senha.
    </Blank></Scroll>
  )
  const shown = bill.month
  const billOf = (id: string) => calc.cards.find((c) => c.cardId === id) // um cartão recém-criado ainda não tem
  const at = data.cards.indexOf(card)
  const y = (i: number) => i * PEEK + (i > at ? OPEN : 0) // os cartões depois do escolhido descem para abrir espaço
  const pocket = y(data.cards.length)
  return (
    <>
      <div className="mini-head"><h3>Cartões</h3><button className="ghost-chip" onClick={() => open('card')}><Line name="mais" size={14} />Novo cartão</button></div>
      <Scroll className="fin-scroll">
      <div className="wallet" style={{ minHeight: pocket + POCKET }}>
        <div className="wl-back" />
        {data.cards.map((c, i) => (
          <button key={c.id} className={`wl-card fn-${c.color}`} style={{ '--y': `${y(i)}px` } as CSSProperties} aria-pressed={c === card} onClick={() => setBill({ cardId: c.id, month: shown })}>
            <span className="wl-top"><b>{c.name}</b><small>{c.tag}</small><strong>{money(billOf(c.id)?.total ?? 0)}</strong></span>
            <span className="wl-more"><i />{billOf(c.id) && `Fatura vence ${dateShort(billOf(c.id)!.dueDate)}`}</span>
          </button>
        ))}
        <button className="wl-view" style={{ '--y': `${y(at)}px` } as CSSProperties} onClick={onView} aria-label={`Ver fatura do cartão ${card.name}`}>Ver fatura</button>
        <div className="wl-pocket" style={{ top: `max(${pocket}px, 100% - ${POCKET + 30}px)` }}>
          <span>Total de {monthName(shown).toLowerCase()}</span><b>{money(calc.cardsTotal)}</b>
        </div>
      </div>
      </Scroll>
    </>
  )
}
