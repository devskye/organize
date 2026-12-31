import { useRef, useState } from 'react'
import Line from '../components/Line'
import Modal from '../components/Modal'
import Scroll from '../components/Scroll'
import { THIS_MONTH, addMonths, monthTitle } from '../shared/dates'
import { money } from '../shared/money'
import AllEntries from './AllEntries'
import BillPane from './BillPane'
import { Blank, Waiting, Welcome } from './Blank'
import Categories from './Categories'
import DayChart from './DayChart'
import EntryRow from './EntryRow'
import { AllGoals, GoalRow } from './Goals'
import Wallet from './Wallet'
import CardForm from './CardForm'
import CategoryForm from './CategoryForm'
import EntryForm from './EntryForm'
import { DepositForm, GoalForm } from './GoalForms'
import { getBillOf, useMonth } from './calc'
import { reached } from './rules'
import { useFinance } from './useFinance'
import type { Edit, Form, Open, OpenBill } from './modals'
import type { Entry } from '../types'

export default function Finance() {
  const { data, saveEntry, removeEntry, endEntry, pay, saveCategory, saveCard, removeCard, saveGoal, removeGoal } = useFinance()
  const [month, showMonth] = useState(THIS_MONTH)
  const [bill, setBill] = useState<OpenBill>({ cardId: '', month: THIS_MONTH }) // cartão e fatura abertos na carteira
  const [viewing, setViewing] = useState(false) // janela da fatura
  const [goals, setGoals] = useState(false) // janela com todas as metas
  const wallet = useRef<HTMLDivElement>(null)
  const setMonth = (m: string) => { showMonth(m); setBill((b) => ({ ...b, month: m })) }
  const [listing, setListing] = useState(false) // janela com todos os lançamentos
  const [form, setForm] = useState<Form | null>(null) // janela aberta

  const open: Open = (kind, item) => setForm({ kind, item: item ?? {} } as Form)
  const close = () => setForm(null)
  /** faz a ação e fecha a janela */
  const then = <T,>(action: (value: T) => void) => (value: T) => { action(value); close() }

  const { result: calc, error, retry } = useMonth(month, bill.month)

  const onSaveEntry = (entry: Entry) => {
    if (!data.entries.some((e) => e.id === entry.id)) setMonth(entry.date.slice(0, 7)) // novo: mostra o mês em que ele entrou
    saveEntry(entry)
    close()
    // compra no cartão: abre a fatura em que ela caiu
    const card = data.cards.find((c) => c.id === entry.cardId)
    if (!card) return
    getBillOf(card.id, entry.date).then((b) => setBill({ cardId: card.id, month: b.month }), () => {}) // sem resposta: a carteira fica como está
    if (viewing || listing) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => wallet.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }), 50)
  }
  const edit: Edit = (item) => open('entry', data.entries.find((e) => e.id === item.id))

  const fresh = !data.entries.length && !data.cards.length && !data.goals.length // ainda não usou nada
  const billCard = data.cards.find((c) => c.id === bill.cardId) ?? data.cards[0]

  return (
    <section className={'page active' + (fresh ? '' : ' fin-page')}>
      <div className="crumb">Organize / Financeiro</div>
      <div className="page-head"><h1 className="page-title">Financeiro <em>Vida financeira</em></h1></div>
      {fresh ? <Welcome open={open} /> : <>
      <div className="month-nav">
        <button onClick={() => setMonth(addMonths(month, -1))} aria-label="Mês anterior">‹</button>
        <span aria-live="polite">{monthTitle(month)}</span>
        <button onClick={() => setMonth(addMonths(month, 1))} aria-label="Próximo mês">›</button>
        {month !== THIS_MONTH && <button className="fn-now" onClick={() => setMonth(THIS_MONTH)}>Mês atual</button>}
      </div>

      {!calc ? <Waiting error={error} retry={retry} /> : <div className="fin-grid">
        <div className="card bal-card">
          <div className="bal-head">
            <div>
              <div className={'bal-value' + (calc.balance < 0 ? '' : ' ok')}>{money(calc.balance)}</div>
              <div className="mini-label">Saldo do mês</div>
              <div className="bal-month">{monthTitle(month)}</div>
            </div>
            <div className="bal-stats">
              <div><span className="mini-label"><i className="dot green" />Entradas</span><b>{money(calc.ins)}</b></div>
              <div><span className="mini-label"><i className="dot gold" />Saídas</span><b>{money(calc.outs)}</b></div>
              <div><span className="mini-label"><i className="dot blue" />A pagar</span><b>{money(calc.due)}</b></div>
            </div>
          </div>
          <DayChart days={calc.days} step={calc.step} month={month} />
        </div>
        <div className="card lan-card">
          <div className="mini-head"><h3>Lançamentos</h3><span className="mini-label">{calc.count} {calc.count === 1 ? 'item' : 'itens'}</span></div>
          <div className="launch-btns">
            <button className="ghost-chip dashed" onClick={() => open('entry', { type: 'out' })}><Line name="mais" size={14} />Nova saída</button>
            <button className="ghost-chip dashed" onClick={() => open('entry', { type: 'in' })}><Line name="mais" size={14} />Nova entrada</button>
          </div>
          <Scroll className="fin-scroll">
          {calc.latest.map((i) => <EntryRow key={i.key} item={i} data={data} edit={edit} pay={pay} />)}
          {!data.entries.length && <Blank icon="lancamentos" title="Anote o primeiro lançamento">Pode ser um gasto ou um dinheiro que entrou. O saldo e o gráfico do mês mudam na hora.</Blank>}
          {data.entries.length > 0 && !calc.count && <p className="fn-none">Nenhum lançamento neste mês.</p>}
          </Scroll>
          {data.entries.length > 0 && <button className="ghost-chip fn-all" onClick={() => setListing(true)}>Ver todos</button>}
        </div>
        <div className="card cards-card" ref={wallet}><Wallet data={data} calc={calc} bill={bill} setBill={setBill} open={open} onView={() => setViewing(true)} /></div>
        <div className="card panel-green cat-card">
          <div className="pg-head"><span className="fn-title"><Line name="categorias" size={20} />Gastos por categoria</span>
            <button className="pg-add" onClick={() => open('category', { type: 'out' })} aria-label="Adicionar categoria" title="Adicionar categoria"><Line name="mais" size={14} /></button></div>
          <Scroll className="pg-body fin-scroll"><Categories list={calc.categories} open={open} /></Scroll>
        </div>
        <div className="card panel-green met-card">
          <div className="pg-head"><span className="fn-title"><Line name="metas" size={20} />Metas</span>
            {data.goals.length > 0 && <button className="pg-add" onClick={() => open('goal')} aria-label="Nova meta" title="Nova meta"><Line name="mais" size={14} /></button>}</div>
          <Scroll className="pg-body fin-scroll">
            {[...data.goals].sort((x, y) => Number(reached(x)) - Number(reached(y))).slice(0, 2).map((g) => <GoalRow key={g.id} goal={g} open={open} small />)}
            {!data.goals.length && <Blank icon="metas" title="O que você quer conquistar?" action="Criar meta" onClick={() => open('goal')}>Uma reserva, uma viagem, um equipamento. Diga quanto precisa e vá guardando.</Blank>}
          </Scroll>
          {data.goals.length > 0 && <button className="ghost-chip fn-all" onClick={() => setGoals(true)}>Ver todas</button>}
        </div>
      </div>}
      </>}

      {listing && <AllEntries data={data} month={month} edit={edit} pay={pay} onClose={() => setListing(false)} />}
      {goals && <AllGoals goals={data.goals} open={open} onClose={() => setGoals(false)} />}
      {viewing && billCard && (
        <Modal title={`Fatura ${billCard.name}`} onClose={() => setViewing(false)} onSubmit={() => setViewing(false)} canSave saveLabel="Fechar" backLabel="">
          <BillPane key={billCard.id} card={billCard} data={data} month={month} bill={bill} setBill={setBill} open={open} edit={edit} pay={pay} />
        </Modal>
      )}
      {form?.kind === 'entry' && <EntryForm entry={form.item} month={month} data={data} onSave={onSaveEntry} onDelete={then(removeEntry)}
        onEnd={(id, end) => { endEntry(id, end); close() }} onNewCategory={saveCategory} onNewCard={saveCard} onClose={close} />}
      {form?.kind === 'card' && <CardForm card={form.item} onSave={then((card) => { saveCard(card); setBill((b) => ({ ...b, cardId: card.id })) })} onDelete={then(removeCard)} onClose={close} />}
      {form?.kind === 'category' && <CategoryForm category={form.item} away={form.item.id ? [] : data.categories.filter((c) => c.type === 'out' && c.hidden)} onSave={then(saveCategory)} onClose={close} />}
      {form?.kind === 'goal' && <GoalForm goal={form.item} onSave={then(saveGoal)} onDelete={then(removeGoal)} onClose={close} />}
      {form?.kind === 'deposit' && <DepositForm goal={form.item} onSave={then(saveGoal)} onDelete={then(removeGoal)} onEdit={() => open('goal', form.item)} onClose={close} />}
    </section>
  )
}
