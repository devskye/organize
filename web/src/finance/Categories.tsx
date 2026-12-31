import Line from '../components/Line'
import { money } from '../shared/money'
import type { Open } from './modals'
import type { FinanceMonth } from '../types'

// As categorias de saída que estão na lista, da que mais gastou para a que menos gastou
export default function Categories({ list, open }: { list: FinanceMonth['categories']; open: Open }) {
  return list.map(({ category: c, spent, percent, over }) => (
    <button className="cat fn-cat" key={c.id} disabled={!c.id} onClick={() => open('category', c)} title={c.id ? 'Editar ou tirar da lista' : undefined}>
      <span className="cat-top"><span className="fn-name"><Line name={c.icon} size={17} />{c.name}</span><em>{money(spent)} {c.budget > 0 && <i>de {money(c.budget)}</i>}</em></span>
      <span className={'bar' + (over ? ' over' : '')}><span style={{ width: `${percent}%` }} /></span>
    </button>
  ))
}
