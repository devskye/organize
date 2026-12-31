import { useEffect, useState } from 'react'
import App from './App'
import Login from './login/Login'
import { useData } from './api/useData'
import { Conta } from './api/context'
import { getSession, signOut as endSession } from './api/session'
import type { Session, User } from './types'

// Porta de entrada: sem login mostra a tela de entrar; com login, o app da conta
export default function Root() {
  const [session, setSession] = useState<Session | null>(null)
  const [error, setError] = useState('')
  const load = () => { setError(''); getSession().then(setSession, (e: Error) => setError(e.message)) }
  useEffect(load, [])

  if (error) return <Wait text={error} action="Tentar de novo" onAction={load} />
  if (!session) return <Wait text="Carregando…" />
  if (!session.user) return <Login onEnter={setSession} />
  return <Account key={session.user.email} user={session.user} onExpire={load} setSession={setSession} />
}

const Wait = ({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }) => (
  <div className="wait"><p role={action ? 'alert' : undefined}>{text}</p>{action && <button className="btn ink" onClick={onAction}>{action}</button>}</div>
)

function Account({ user, onExpire, setSession }: { user: User; onExpire: () => void; setSession: (session: Session) => void }) {
  const { data, version, change, flush, note, retry } = useData(user, onExpire)
  if (!data) return note ? <Wait text={note} action="Tentar de novo" onAction={retry} /> : <Wait text="Carregando…" />
  const signOut = async () => {
    await flush()
    await endSession().then(setSession, onExpire)
  }
  return <Conta value={{ data, change, version }}><App user={user} note={note} onSignOut={signOut} /></Conta>
}
