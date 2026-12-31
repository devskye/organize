import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// a ordem importa: um estilo pode ajustar os de cima
import './styles/base.css'
import './styles/scroll.css'
import './styles/select.css'
import './styles/theme.css'
import './styles/modals.css'
import './styles/finance.css'
import './styles/calendar.css'
import './styles/search.css'
import './styles/login.css'
import './styles/forest.css'
import './styles/home.css'
import './styles/fonts.css' // tire esta linha para voltar às fontes antigas
import Root from './Root'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
