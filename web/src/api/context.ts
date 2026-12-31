// Dá às telas os dados da conta, sem passar de componente em componente
import { createContext, use } from 'react'
import { upsert } from '../shared/lists'
import type { Data, Setter } from '../types'

/** `version` muda cada vez que algo é salvo: é quando as contas do backend precisam ser refeitas */
export const Conta = createContext<{ data: Data; change: Setter<Data>; version: number } | null>(null)

export function useConta() {
  const conta = use(Conta)
  if (!conta) throw new Error('useConta só funciona dentro de <Conta>')
  return conta
}

/** Uma lista da conta e o que dá para fazer com ela. Cada mudança aparece na hora e vai para o servidor. */
export function useLista<K extends keyof Data>(name: K) {
  type One = Data[K][number]
  const { data, change } = useConta()
  const edit = (fn: (list: One[]) => One[]) => change((d) => ({ ...d, [name]: fn(d[name]) }))
  return {
    list: data[name],
    edit,
    save: (item: One) => edit((all) => upsert(all, item)),
    remove: (id: string) => edit((all) => all.filter((x) => x.id !== id)),
    patch: (id: string, fn: (item: One) => One) => edit((all) => all.map((x) => (x.id === id ? fn(x) : x))),
  }
}
