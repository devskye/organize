import { useState } from 'react'
import Line from '../components/Line'
import Modal, { Choice } from '../components/Modal'
import { money } from '../shared/money'
import { reached } from './rules'
import type { Open } from './modals'
import type { Goal } from '../types'

// Uma meta. No quadro (`small`) clicar guarda dinheiro; em "Ver todas" clicar edita
export function GoalRow({ goal: g, open, small = false }: { goal: Goal; open: Open; small?: boolean }) {
  return (
    <div className="cat fn-goal">
      <button type="button" className="fn-cat" onClick={() => open(small ? 'deposit' : 'goal', g)} title={small ? 'Guardar ou retirar' : 'Editar meta'}>
        <span className="cat-top"><span className="fn-name"><Line name={g.icon} size={17} />{g.name}</span><em>{money(g.saved)} <i>de {money(g.target)}</i></em></span>
        <span className="bar"><span style={{ width: `${Math.min(100, (g.saved / g.target) * 100)}%` }} /></span>
      </button>
      {!small && <div className="fn-goal-foot">
        <small>{reached(g) ? 'Meta alcançada!' : `Faltam ${money(g.target - g.saved)}`}</small>
        <button type="button" className="ghost-chip" onClick={() => open('deposit', g)}>Guardar ou retirar</button>
      </div>}
    </div>
  )
}

// Janela "Ver todas" das metas
export function AllGoals({ goals, open, onClose }: { goals: Goal[]; open: Open; onClose: () => void }) {
  const [show, setShow] = useState<'all' | 'open' | 'done'>('all')
  const found = goals.filter((g) => show === 'all' || reached(g) === (show === 'done'))
  return (
    <Modal title="Metas" onClose={onClose} onSubmit={onClose} canSave saveLabel="Fechar" backLabel="">
      <Choice label="Mostrar" value={show} onChange={setShow} options={[['all', 'Todas'], ['open', 'Em andamento'], ['done', 'Alcançadas']]} />
      <div className="fn-found">
        <span aria-live="polite">{found.length} {found.length === 1 ? 'meta' : 'metas'} · {money(found.reduce((t, g) => t + g.saved, 0))} guardados</span>
        <button type="button" onClick={() => open('goal')}>Nova meta</button>
      </div>
      <div className="fn-list goals">
        {found.map((g) => <GoalRow key={g.id} goal={g} open={open} />)}
        {!found.length && <p className="fn-none">{show === 'done' ? 'Nenhuma meta alcançada ainda.' : 'Nenhuma meta em andamento.'}</p>}
      </div>
    </Modal>
  )
}
