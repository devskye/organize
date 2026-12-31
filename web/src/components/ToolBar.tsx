import { SearchIcon } from './icons'
import Line from './Line'
import Bell from '../notices/Bell'
import type { Page } from '../types'

interface Props { dark: boolean; setDark: (dark: boolean) => void; onSearch: () => void; onSignOut: () => void; setPage: (page: Page) => void }

// Barra acima do topo, igual em todas as telas: busca, claro/escuro e notificações
export default function ToolBar({ dark, setDark, onSearch, onSignOut, setPage }: Props) {
  const theme = dark ? 'Mudar para o dia' : 'Mudar para a noite'
  return (
    <div className="topline">
      <button className="t-icon" title="Buscar (Ctrl + K)" aria-label="Buscar" onClick={onSearch}><SearchIcon /></button>
      <button className="t-icon" title={theme} aria-label={theme} onClick={() => setDark(!dark)}><Line name={dark ? 'tarde' : 'noite'} size={17} /></button>
      <Bell onOpen={setPage} />
      <button className="t-icon top-out" title="Sair da conta" aria-label="Sair da conta" onClick={onSignOut}><Line name="sair" size={16} /></button>
    </div>
  )
}
