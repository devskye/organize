import { useLista } from '../api/context'

/** Escolha lembrada na conta, em qualquer aparelho; sem nada salvo, vale a primeira opção */
export function usePreference<T extends string>(id: string, options: readonly [T, ...T[]]) {
  const { list, save } = useLista('preferencias')
  const saved = list.find((p) => p.id === id)?.value
  return [options.find((o) => o === saved) ?? options[0], (value: T) => save({ id, value })] as const
}
