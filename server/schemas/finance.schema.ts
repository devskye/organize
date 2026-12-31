// O que cada endereço do Financeiro recebe depois do "?"
import { z } from 'zod'

const month = z.string('Diga o mês.').regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Mês inválido.')
const day = z.string('Diga o dia.').regex(/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/, 'Dia inválido.')
const card = z.string('Diga o cartão.').min(1, 'Diga o cartão.').max(64)

export const FINANCE_QUERIES = {
  // `hoje` vem da tela: o servidor pode estar em outro fuso
  month: z.object({ mes: month, fatura: month, hoje: day }),
  bill: z.object({ cartao: card, mes: month, inicio: month, hoje: day }),
  billOf: z.object({ cartao: card, data: day }),
  search: z.object({
    mes: month, hoje: day, meses: z.coerce.number('Período inválido.').int().min(1).max(12).default(1),
    busca: z.string().max(200, 'A busca é longa demais.').default(''),
    tipo: z.enum(['all', 'in', 'out'], 'Tipo inválido.').default('all'),
    categoria: z.string().max(64).default('all'),
    situacao: z.enum(['all', 'paid', 'open', 'card'], 'Situação inválida.').default('all'),
  }),
  home: z.object({ mes: month }),
}
export type QueryOf<K extends keyof typeof FINANCE_QUERIES> = z.output<(typeof FINANCE_QUERIES)[K]>
