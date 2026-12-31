// Entrar, criar conta e sair
import { call } from './client'
import type { Session } from '../types'

interface Access { email: string; password: string }
export const getSession = () => call<Session>('GET', '/me')
export const signIn = ({ email, password }: Access) => call<Session>('POST', '/entrar', { email, password })
export const signUp = (form: Access & { name: string }) => call<Session>('POST', '/criar', form)
export const signOut = () => call<Session>('POST', '/sair', {})
