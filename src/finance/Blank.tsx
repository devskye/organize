import type { ReactNode } from 'react'
import Line from '../components/Line'
import type { Forms, Open } from './modals'

// Espaço vazio: diz para que serve e qual é o primeiro passo
interface BlankProps { icon?: string; title: string; children: ReactNode; action?: string; onClick?: () => void; art?: ReactNode }
export function Blank({ icon = '', title, children, action, onClick, art }: BlankProps) {
  return (
    <div className="blank">
      {art ?? <i><Line name={icon} size={26} /></i>}
      <h4>{title}</h4>
      <p>{children}</p>
      {action && <button className="btn ink" onClick={onClick}><Line name="mais" size={16} />{action}</button>}
    </div>
  )
}

const STEPS: [keyof Forms, string, string, string][] = [
  ['entry', 'lancamentos', 'Anotar um gasto', 'Ou um dinheiro que entrou'],
  ['card', 'financeiro', 'Colocar um cartão', 'Para acompanhar a fatura'],
  ['goal', 'metas', 'Criar uma meta', 'E ir guardando aos poucos'],
]
// Primeira vez no Financeiro: três jeitos de começar
export const Welcome = ({ open }: { open: Open }) => (
  <div className="welcome">
    <h2>Vamos organizar seu dinheiro</h2>
    <p>Comece por onde quiser. Seu mês aparece aqui assim que você adicionar a primeira coisa.</p>
    <div>
      {STEPS.map(([kind, icon, title, text]) => (
        <button key={kind} onClick={() => open(kind)}><i><Line name={icon} size={22} /></i><b>{title}</b><small>{text}</small></button>
      ))}
    </div>
  </div>
)

/** Enquanto a conta não chega do backend, ou se ela não veio */
export const Waiting = ({ error, retry }: { error: string; retry: () => void }) => (
  <p className="fn-none" role={error ? 'alert' : 'status'}>{error || 'Carregando…'}{error && <> <button type="button" className="ghost-chip" onClick={retry}>Tentar de novo</button></>}</p>
)
