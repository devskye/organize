import { useEffect, useState } from 'react'
import { call } from './client'
import { useConta } from './context'

/**
 * Um resultado calculado pelo backend. Busca de novo quando o endereço muda e quando uma mudança sua é salva;
 * enquanto isso, continua o resultado anterior. `path` null = não busca. `wait` espera a pessoa parar de digitar.
 */
export function useCalc<T>(path: string | null, wait = 0) {
  const { version } = useConta()
  const [state, setState] = useState<{ result: T | null; error: string }>({ result: null, error: '' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!path) return setState({ result: null, error: '' })
    let current = true // resposta atrasada de um pedido antigo não vale
    const timer = setTimeout(() => call<T>('GET', path).then(
      (result) => { if (current) setState({ result, error: '' }) },
      (e: Error) => { if (current) setState({ result: null, error: e.message }) },
    ), wait)
    return () => { current = false; clearTimeout(timer) }
  }, [path, version, attempt])
  return { ...state, retry: () => setAttempt((n) => n + 1) }
}
