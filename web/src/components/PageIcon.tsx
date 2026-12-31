import type { Page } from '../types'

// Ícone ilustrado de cada tela, dos arquivos que o dono do app enviou (public/icones)
export default function PageIcon({ page, size = 40 }: { page: Page; size?: number }) {
  return <img className="page-icon" src={`/icones/${page}.webp`} width={size} height={size} alt="" draggable={false} />
}
