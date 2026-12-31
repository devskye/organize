// Mantém os dados da conta na tela e salvos na API
import { useEffect, useState } from 'react'
import { call, fitsOnClose, type ApiError } from './client'
import { apply, diff } from './changes'
import type { Changes, Data, Setter, User } from '../types'

// Nada fica salvo no navegador. O que o servidor ainda não confirmou espera aqui, na memória da página:
// sobrevive a um login vencido, e fechar a aba com algo sem salvar mostra o aviso do navegador.
const waiting = new Map<string, Changes>() // e-mail da conta -> mudanças

export function useData(user: User, onExpire: () => void) {
  const [data, setData] = useState<Data | null>(null)
  const [version, setVersion] = useState(0)
  const [note, setNote] = useState('')
  const [tools] = useState(build)

  function build() {
    let base: Data | null = null, now: Data | null = null, sending: Promise<void> | null = null
    let timer: ReturnType<typeof setTimeout> | undefined, stopped = false, failing = false

    const pending = () => waiting.get(user.email)
    const show = (next: Data) => { now = next; setData(next) }
    const later = (ms: number) => { clearTimeout(timer); if (!stopped) timer = setTimeout(flush, ms) }

    async function load() {
      if (sending) return
      const seen = now
      try {
        const saved = await call<{ email: string; data: Data }>('GET', '/dados')
        if (saved.email !== user.email) return onExpire() // outra conta entrou neste navegador
        if (sending || now !== seen) return // você mexeu enquanto carregava; o envio cuida disso
        const mine = pending()
        base = saved.data
        setNote('')
        const next = mine ? apply(saved.data, mine) : saved.data
        if (!now || JSON.stringify(next) !== JSON.stringify(now)) { show(next); setVersion((v) => v + 1) }
        if (mine) later(0)
      } catch (e) {
        const { status, message } = e as ApiError
        if (status === 401) onExpire()
        else if (!now) setNote(message)
      }
    }

    async function send() {
      const sent = now!
      const changes = diff(base!, sent)
      if (!Object.keys(changes).length) return void waiting.delete(user.email)
      try {
        await call('PATCH', '/dados', { email: user.email, changes })
        base = sent
        failing = false
        setNote('')
        setVersion((v) => v + 1)
        if (now === sent) waiting.delete(user.email)
        else { waiting.set(user.email, diff(base, now!)); later(0) }
      } catch (e) {
        const { status, message } = e as ApiError
        failing = true
        if (status === 401) onExpire()
        else if (status === 400) setNote(`Não consegui salvar a última mudança. ${message}`)
        else { setNote('Ainda não consegui salvar no servidor. Vou tentar de novo.'); later(5000) }
      }
    }
    async function flush() {
      clearTimeout(timer)
      if (sending) await sending
      if (!base || !pending()) return
      sending = send()
      try { await sending } finally { sending = null }
    }

    // as telas só aparecem depois de carregar, então `now` e `base` já existem aqui
    const change: Setter<Data> = (next) => {
      const value = typeof next === 'function' ? next(now!) : next
      if (value === now) return
      show(value)
      waiting.set(user.email, diff(base!, value))
      later(50) // junta mudanças seguidas em um envio só
    }
    // fechando a aba: manda o que falta; se não dá para garantir o envio, o navegador pergunta antes de fechar
    const leave = (e: BeforeUnloadEvent) => {
      const mine = pending()
      if (!mine) return
      if (failing || sending || !fitsOnClose(JSON.stringify(mine))) e.preventDefault()
      flush()
    }
    const hide = () => { if (document.hidden) flush() } // no celular, trocar de app pode ser o último aviso
    const start = () => { stopped = false; load() }
    const stop = () => { stopped = true; clearTimeout(timer) }
    return { load, flush, change, start, stop, leave, hide }
  }

  useEffect(() => {
    const { load, start, stop, leave, hide } = tools
    start()
    window.addEventListener('focus', load)
    window.addEventListener('beforeunload', leave)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('focus', load)
      window.removeEventListener('beforeunload', leave)
      document.removeEventListener('visibilitychange', hide)
      stop()
    }
  }, [])

  const { load, flush, change } = tools
  return { data, version, change, flush, retry: load, note, saved: () => !waiting.has(user.email) }
}
