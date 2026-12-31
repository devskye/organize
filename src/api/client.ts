// Único lugar do app que chama a API
export class ApiError extends Error {
  readonly status?: number // sem status = não falou com o servidor
  constructor(message: string, status?: number) { super(message); this.status = status }
}

// keepalive: o envio termina mesmo se a aba fechar; o navegador só aceita até 64 KB
export const fitsOnClose = (text: string) => text.length * 3 < 64000 // letra acentuada ocupa até 3 bytes

export async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const text = body === undefined ? '' : JSON.stringify(body)
  let res: Response, data
  try {
    res = await fetch(`/api${path}`, { method, ...(text ? { headers: { 'Content-Type': 'application/json' }, body: text, keepalive: fitsOnClose(text) } : {}) })
    data = await res.json()
  } catch { throw new ApiError('Não consegui falar com o servidor. Tente de novo.') }
  if (!res.ok) throw new ApiError(data.error, res.status)
  return data
}
