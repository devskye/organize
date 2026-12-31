import Line from './Line'
import type { Page } from '../types'

// título e subtítulo de cada tela
const TITLES: Record<Page, [title: string, text: string]> = {
  inicio: ['Início', ''],
  tarefas: ['Tarefas', 'Sua semana, dia a dia'],
  habitos: ['Hábitos', 'O que você repete todo dia'],
  cerebro: ['Segundo cérebro', 'Ideias e reflexões'],
  financeiro: ['Financeiro', 'Entradas, saídas e cartões'],
  agenda: ['Agenda', 'Compromissos'],
}

interface Props { page: Page; onNewFolder: () => void }

// Topo das telas de dentro: uma cena para cada tela, o nome da tela e, no Segundo cérebro, o botão de nova pasta
export default function Topbar({ page, onNewFolder }: Props) {
  const [title, text] = TITLES[page]
  return (
    <header className={`topbar scene at-${page}`}>
      <div className="tc-title"><h1>{title}</h1><p>{text}</p></div>
      {page === 'cerebro' && <button className="btn ink" onClick={onNewFolder}><Line name="mais" size={16} />Nova pasta</button>}
    </header>
  )
}
