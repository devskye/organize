import { z } from 'zod'

const email = z.string('Escreva seu e-mail.').trim().toLowerCase().max(120, 'O e-mail é longo demais.').regex(/^\S+@\S+\.\S+$/, 'Esse e-mail não parece certo.')

export const SignUp = z.object({
  name: z.string('Escreva seu nome.').trim().min(1, 'Escreva seu nome.').max(80, 'O nome é longo demais.'),
  email,
  password: z.string('Escreva uma senha.').min(8, 'A senha precisa ter pelo menos 8 caracteres.').max(200, 'A senha é longa demais.'),
})
export const SignIn = z.object({ email, password: z.string('Escreva sua senha.').max(200, 'A senha é longa demais.') })
