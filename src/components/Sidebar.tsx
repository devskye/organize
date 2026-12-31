import Brand from './Brand'
import Line from './Line'
import PageIcon from './PageIcon'
import type { Page, User } from '../types'

const NAV: [Page, string][] = [
  ['inicio', 'Início'], ['tarefas', 'Tarefas'], ['habitos', 'Hábitos'],
  ['cerebro', 'Segundo cérebro'], ['financeiro', 'Financeiro'], ['agenda', 'Agenda'],
]

interface Props { page: Page; setPage: (page: Page) => void; pending: number; user: User; onSignOut: () => void }

export default function Sidebar({ page, setPage, pending, user, onSignOut }: Props) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-name"><Brand /></span>
      </div>

      <nav className="sb-nav">
        {NAV.map(([id, label]) => (
          <a key={id} className={'nav-item' + (page === id ? ' active' : '')} onClick={() => setPage(id)}>
            <span className="ni-ico"><PageIcon page={id} /></span>
            <span className="ni-txt">{label}</span>
            {id === 'tarefas' && pending > 0 && <span className="ni-badge">{pending}</span>}
          </a>
        ))}
      </nav>

      <div className="sb-bottom">
        <div className="sb-user"><div className="avatar" /><span>{user.name}<small>{user.email}</small></span>
          <button className="sb-out" title="Sair da conta" aria-label="Sair da conta" onClick={onSignOut}><Line name="sair" size={17} /></button></div>
      </div>
    </aside>
  )
}
