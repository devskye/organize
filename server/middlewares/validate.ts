import type { RequestHandler, Response } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import type { z } from 'zod'

/** Função de rota que recebe o corpo no formato do schema: Handler<typeof SignIn> */
export type Handler<T extends z.ZodType> = RequestHandler<ParamsDictionary, unknown, z.output<T>>

// Confere o corpo do pedido com um schema do Zod. Se passar, `req.body` já chega limpo e com o tipo certo no controller.
export const validate = <T extends z.ZodType>(schema: T): Handler<T> => (req, _res, next) => {
  req.body = schema.parse(req.body) // se não passar, o error-handler responde 400
  next()
}

// O mesmo para o que vem depois do "?" no endereço. O controller pega com `queryOf(res, schema)`.
export const validateQuery = (schema: z.ZodType): RequestHandler => (req, res, next) => {
  res.locals.query = schema.parse(req.query)
  next()
}
export const queryOf = <T extends z.ZodType>(res: Response, _schema: T) => res.locals.query as z.output<T>
