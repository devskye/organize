// A senha nunca é guardada, só um hash dela (scrypt)
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const run = promisify<string, string, number, Buffer>(scrypt)

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex')
  return { salt, hash: (await run(password, salt, 64)).toString('hex') }
}

// calcula o hash mesmo sem conta, para o tempo de resposta não contar quais e-mails existem
export async function passwordMatches(password: string, saved: { salt: string; hash: string } | null) {
  const hash = await run(password, saved?.salt ?? 'x', 64)
  return !!saved && timingSafeEqual(hash, Buffer.from(saved.hash, 'hex'))
}
