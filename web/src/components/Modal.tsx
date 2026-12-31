import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import Scroll from './Scroll'
import Line from './Line'
import { money } from '../shared/money'
import type { Options } from '../types'

/** Opções de excluir, já com a confirmação */
export type Remove = [text: string, action: () => void][]

interface Props {
  title: string; onClose: () => void; onSubmit: () => void; canSave: boolean; saveLabel?: string; backLabel?: string; remove?: Remove; aside?: [text: string, action: () => void]; children: ReactNode
}

// Janela com título, corpo e rodapé (Excluir / Cancelar / Salvar). `aside` é uma ação que não apaga nada, então não pede confirmação
export default function Modal({ title, onClose, onSubmit, canSave, saveLabel = 'Salvar', backLabel = 'Cancelar', remove, aside, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [confirming, setConfirming] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const left = useRef(false) // muda na hora, então clique duplo não salva duas vezes
  // toca a saída (150ms, igual ao CSS) e só então fecha ou salva
  const leave = (action: () => void) => {
    if (left.current) return
    left.current = true
    setLeaving(true)
    setTimeout(action, 150)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (canSave) leave(onSubmit)
  }

  useEffect(() => {
    const d = dialog.current!
    d.showModal()
    d.querySelector<HTMLElement>('[data-focus]')?.focus()
    return () => d.close()
  }, [])

  return (
    <dialog ref={dialog} className={'tm fn' + (leaving ? ' leaving' : '')} aria-labelledby="fn-title" onCancel={(e) => { e.preventDefault(); leave(onClose) }}>
      <form onSubmit={submit}>
        <header>
          <h2 id="fn-title">{title}</h2>
          <button type="button" className="tm-x" onClick={() => leave(onClose)} aria-label="Fechar"><Line name="fechar" size={16} /></button>
        </header>
        <Scroll className="tm-body">{children}</Scroll>
        <footer>
          {remove && !confirming && <button type="button" className="tm-del" onClick={() => setConfirming(true)}>Excluir</button>}
          {aside && <button type="button" className="tm-aside" onClick={() => leave(aside[1])}>{aside[0]}</button>}
          {remove && confirming
            ? <>
                <button type="button" onClick={() => setConfirming(false)}>Voltar</button>
                {remove.map(([label, action]) => <button type="button" className="tm-danger" key={label} onClick={() => leave(action)}>{label}</button>)}
              </>
            : <>
                {backLabel && <button type="button" onClick={() => leave(onClose)}>{backLabel}</button>}
                <button type="submit" className="tm-save" disabled={!canSave}>{saveLabel}</button>
              </>}
        </footer>
      </form>
    </dialog>
  )
}

// Botões em que só um fica marcado: options = [[valor, texto], ...]
export function Choice<T extends string | boolean>({ label, options, value, onChange }: { label: string; options: Options<T>; value: T; onChange: (value: T) => void }) {
  return (
    <div className="tm-choice" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button type="button" key={String(v)} aria-pressed={value === v} onClick={() => onChange(v)}>{text}</button>
      ))}
    </div>
  )
}

// Campo de dinheiro: digite só os números, os centavos entram sozinhos
interface MoneyProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> { value: number; onChange: (cents: number) => void; label: string }
export function Money({ value, onChange, label, ...rest }: MoneyProps) {
  return (
    <input {...rest} inputMode="numeric" aria-label={label} value={money(value)}
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(-11)))}
      onSelect={(e) => { const input = e.currentTarget, end = input.value.length; if (input.selectionStart !== end) input.setSelectionRange(end, end) }} />
  )
}

// Escolha de ícone: options = [[nome no Line.jsx, texto], ...]
export function Icons({ value, onChange, options }: { value: string; onChange: (icon: string) => void; options: Options }) {
  return (
    <div className="icons" role="group" aria-label="Ícone">
      {options.map(([name, text]) => <button type="button" key={name} title={text} aria-label={text} aria-pressed={value === name} onClick={() => onChange(name)}><Line name={name} /></button>)}
    </div>
  )
}
