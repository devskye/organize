import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Scroll from './components/Scroll'
import ToolBar from './components/ToolBar'
import Topbar from './components/Topbar'
import Hero from './home/Hero'
import Home from './home/Home'
import Tasks from './tasks/Tasks'
import Finance from './finance/Finance'
import Habits from './habits/Habits'
import Notes from './notes/Notes'
import Calendar from './calendar/Calendar'
import Search from './search/Search'
import { useTasks } from './tasks/useTasks'
import { TODAY, watchDay } from './shared/dates'
import { usePreference } from './shared/usePreference'
import type { Folder, Page, User } from './types'

interface Props { user: User; note: string; onSignOut: () => void }

// Menu, topo e a página aberta. Cada página busca os próprios dados (useTasks, useHabits...).
export default function App({ user, note, onSignOut }: Props) {
  const [page, setPage] = useState<Page>('inicio')
  const [mode, setMode] = usePreference('modo', ['claro', 'escuro'])
  const [focus, setFocus] = useState(TODAY) // dia mostrado em Tarefas; fica aqui para ser lembrado ao trocar de página
  const [day, setDay] = useState(TODAY) // dia aberto na Agenda; o calendário da Início também escolhe
  const [folder, setFolder] = useState<Partial<Folder> | null>(null) // pasta aberta na janela; o botão "Nova pasta" está no topo
  const [searching, setSearching] = useState(false)

  const pending = useTasks().tasks.filter((t) => t.status !== 'done')

  useEffect(watchDay, [])
  useEffect(() => { // Ctrl + K abre a busca, se não houver outra janela aberta
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      if (!document.querySelector('dialog[open]')) setSearching(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => { document.body.classList.toggle('escuro', mode === 'escuro') }, [mode]) // o CSS usa body.escuro
  useEffect(() => () => document.body.classList.remove('escuro'), []) // ao sair, o login volta ao tema claro
  useEffect(() => { document.querySelector('.content')?.scrollTo(0, 0) }, [page])

  const pages: Record<Page, () => ReactNode> = {
    inicio: () => <Home setPage={setPage} onTaskDate={setFocus} onDay={(date) => { setDay(date); setPage('agenda') }} />,
    tarefas: () => <Tasks focus={focus} setFocus={setFocus} />,
    habitos: () => <Habits />,
    cerebro: () => <Notes form={folder} setForm={setFolder} />,
    financeiro: () => <Finance />,
    agenda: () => <Calendar day={day} setDay={setDay} />,
  }

  return (
    <div className="app">
      <Sidebar page={page} setPage={setPage} pending={pending.length} user={user} onSignOut={onSignOut} />
      <main className="main">
        <ToolBar dark={mode === 'escuro'} setDark={(dark) => setMode(dark ? 'escuro' : 'claro')} onSearch={() => setSearching(true)} onSignOut={onSignOut} setPage={setPage} />
        {page === 'inicio' ? <Hero user={user} onTaskDate={setFocus} /> : <Topbar page={page} onNewFolder={() => setFolder({})} />}
        <Scroll className="content">{pages[page]()}</Scroll>
      </main>
      {searching && <Search onClose={() => setSearching(false)} />}
      {note && <p className="unsaved" role="status">{note}</p>}
    </div>
  )
}
