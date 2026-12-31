// O banco fica fora da pasta do projeto, para nunca ser publicado junto com o site
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

const file = process.env.ORGANIZE_FLORESTA_DB || join(homedir(), '.organize-floresta', 'floresta.db')
mkdirSync(dirname(file), { recursive: true })
export const DB_URL = `file:${file.replaceAll('\\', '/')}`
