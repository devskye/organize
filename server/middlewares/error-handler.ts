// Último middleware: transforma qualquer erro em uma resposta com mensagem
import type { ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'
import { Problem } from '../errors.ts'

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)
  const send = (status: number, message: string) => void res.status(status).json({ error: message })
  if (error instanceof Problem) return send(error.status, error.message)
  if (error instanceof ZodError) {
    // nas contas a mensagem é nossa; nos dados, diz onde está o problema
    const { message, path } = error.issues[0]
    return send(400, path[0] === 'changes' ? `Formato inválido em ${path.slice(1).join('.')}.` : message)
  }
  if (error?.type === 'entity.too.large') return send(413, 'Dados grandes demais.')
  if (error?.type === 'entity.parse.failed') return send(400, 'Formato inválido.')
  console.error(error)
  send(500, 'Algo deu errado no servidor.')
}
