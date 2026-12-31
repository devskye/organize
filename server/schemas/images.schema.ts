import { z } from 'zod'

export const SLOTS = ['topo', 'frase'] as const // lugares da Início que aceitam imagem
export const Slot = z.enum(SLOTS)
export type Slot = z.output<typeof Slot>

const email = z.string() // conta que a tela acha que está aberta
export const ImageSave = z.strictObject({
  email,
  /** em base64; sem ela, muda só a parte que aparece */
  data: z.base64('Imagem inválida.').max(3_500_000, 'A imagem é grande demais.').optional(),
  /** parte da imagem que aparece quando ela é cortada: 0 em cima, 100 embaixo */
  position: z.int().min(0).max(100),
})
export const ImageRemove = z.strictObject({ email })
