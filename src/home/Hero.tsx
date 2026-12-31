import Line from '../components/Line'
import { TODAY, dateLong, dayName } from '../shared/dates'
import QuickAdd from './QuickAdd'
import { greeting } from './rules'
import { useNow } from './useNow'
import type { User } from '../types'

interface Props { user: User; onTaskDate: (date: string) => void }

// Topo da Início: o banner (public/banner, um de dia e um à noite), a saudação, os botões de adicionar e o relógio
export default function Hero({ user, onTaskDate }: Props) {
  const now = useNow()
  return (
    <header className="hero scene">
      <div className="hero-text">
        <h1>{greeting(now.getHours())}, {user.name.split(' ')[0]} <Line name="broto" size={30} /></h1>
        <QuickAdd onTaskDate={onTaskDate} />
      </div>
      <div className="hero-time">
        <span>{dayName(TODAY)}, {dateLong(TODAY)}</span>
        <time>{now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</time>
      </div>
    </header>
  )
}
