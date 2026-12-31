import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import Brand from '../components/Brand'
import Line from '../components/Line'
import { Choice } from '../components/Modal'
import { signIn, signUp } from '../api/session'
import type { Session } from '../types'

// a semana de hoje, de segunda a domingo
const week = () => {
  const now = new Date()
  return ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map((name, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + i)
    return { name, day: d.getDate(), today: d.getDate() === now.getDate() }
  })
}

export default function Login({ onEnter }: { onEnter: (session: Session) => void }) {
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const field = (key: keyof typeof form, label: string, props: InputHTMLAttributes<HTMLInputElement>) => (
    <label className="lg-field">{label}<input required name={key} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} /></label>
  )
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try { onEnter(await (creating ? signUp : signIn)(form)) } catch (err) { setError((err as Error).message); setBusy(false) }
  }
  return (
    <div className="login">
      <section className="lg-side scene">
        <b className="lg-brand"><Brand size={42} /></b>
        <div className="lg-day" aria-hidden="true">
          <div className="lg-week">{week().map((d) => <span key={d.day} className={d.today ? 'on' : ''}><small>{d.name}</small><b>{d.day}</b></span>)}</div>
          {([['Treino', '07:00', true], ['Pagar a conta de luz', '12:30', true], ['Mercado da semana', '18:00', false]] as [string, string, boolean][]).map(([text, hour, done]) => (
            <div className={`lg-row${done ? ' done' : ''}`} key={text}><i>{done && <Line name="check" size={13} />}</i><span>{text}</span><small>{hour}</small></div>
          ))}
        </div>
        <p>Suas tarefas, hábitos, dinheiro e ideias em um lugar só.</p>
      </section>

      <main className="lg-main">
        <form onSubmit={submit}>
          <h1>{creating ? 'Crie a sua conta' : 'Entre na sua conta'}</h1>
          <Choice label="Acesso" options={[[false, 'Entrar'], [true, 'Criar conta']]} value={creating} onChange={(v) => { setCreating(v); setError('') }} />
          {creating && field('name', 'Nome', { autoComplete: 'name', maxLength: 80 })}
          {field('email', 'E-mail', { type: 'email', autoComplete: 'username', maxLength: 120 })}
          <div className="lg-pass">
            {field('password', creating ? 'Senha (8 caracteres ou mais)' : 'Senha', { type: visible ? 'text' : 'password', autoComplete: creating ? 'new-password' : 'current-password', minLength: creating ? 8 : undefined, maxLength: 200 })}
            <button type="button" aria-label="Mostrar senha" aria-pressed={visible} onClick={() => setVisible(!visible)}><Line name={visible ? 'olhoFechado' : 'olho'} /></button>
          </div>
          {error && <p className="lg-error" role="alert">{error}</p>}
          <button className="btn ink" disabled={busy}>{creating ? 'Criar conta' : 'Entrar'}</button>
        </form>
      </main>
    </div>
  )
}
