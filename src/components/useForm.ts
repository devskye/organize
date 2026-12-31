import { useState } from 'react'

/** Campos de uma janela: const [form, set, setForm] = useForm({ nome: '' }); set('nome', 'Ana') */
export default function useForm<T extends object>(start: T) {
  const [form, setForm] = useState(start)
  const set = <K extends keyof T>(field: K, value: T[K]) => setForm((f) => ({ ...f, [field]: value }))
  return [form, set, setForm] as const
}
