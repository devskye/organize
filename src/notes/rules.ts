// Segundo cérebro: notas, ideias, referências e links.
import type { Folder, Note } from '../types'

// pastas que sempre existem; as criadas por você têm custom: true. O `kind` do conteúdo é o id da pasta.
export const FIXED: Folder[] = [
  { id: 'nota', name: 'Notas', icon: 'nota', color: 'preto' },
  { id: 'ideia', name: 'Ideias', icon: 'luz', color: 'limao' },
  { id: 'referencia', name: 'Referências', icon: 'marcador', color: 'lilas' },
  { id: 'link', name: 'Links', icon: 'link', color: 'cinza' },
]
export const FOLDER_COLORS: [string, string][] = [['lilas', 'Lilás'], ['limao', 'Verde-limão'], ['amarelo', 'Amarelo'], ['laranja', 'Laranja'], ['cinza', 'Cinza'], ['preto', 'Preto']]
export const FOLDER_ICONS: [string, string][] = [
  ['etiqueta', 'Etiqueta'], ['livro', 'Livros'], ['estudo', 'Estudo'], ['trabalho', 'Trabalho'], ['computador', 'Computador'], ['talheres', 'Receitas'],
  ['casa', 'Casa'], ['viagem', 'Viagem'], ['saude', 'Saúde'], ['roupa', 'Roupas'], ['controle', 'Jogos'], ['presente', 'Presentes'],
]

// "site.com/pagina" vira "https://site.com/pagina"; devolve '' se não for um endereço da web
export function webAddress(text: string) {
  const value = text.trim()
  if (!value || /\s/.test(value)) return ''
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`)
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') ? url.href : ''
  } catch { return '' }
}
export const siteOf = (url: string) => new URL(url).hostname.replace(/^www\./, '')

// sem título, usa a primeira linha do texto ou o nome do site
export const titleOf = (n: Note) => n.title || n.text.split('\n')[0] || (n.url ? siteOf(n.url) : '')

// fixados primeiro; depois, os mexidos por último
export const sorted = (notes: Note[]) => [...notes].sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || b.changed.localeCompare(a.changed))
