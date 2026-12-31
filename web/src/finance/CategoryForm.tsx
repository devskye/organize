import Line from '../components/Line'
import Modal, { Icons, Money } from '../components/Modal'
import useForm from '../components/useForm'
import { Name, newId, type FormProps } from './fields'
import type { Category, Draft, Options } from '../types'

const CATEGORY_ICONS: Options = [
  ['etiqueta', 'Etiqueta'], ['repetir', 'Assinatura'], ['talheres', 'Comida'], ['carrinho', 'Mercado'], ['controle', 'Lazer'], ['casa', 'Casa'], ['luz', 'Luz'],
  ['carro', 'Carro'], ['saude', 'Saúde'], ['roupa', 'Roupa'], ['pet', 'Pet'], ['presente', 'Presente'], ['viagem', 'Viagem'], ['trabalho', 'Trabalho'],
  ['sacola', 'Compras'], ['estudo', 'Estudo'],
]
// Nas categorias padrão só o limite muda. "Tirar da lista" esconde do quadro, mas ela continua disponível ao lançar.
// `away` são as que estão fora do quadro, para trazer de volta
export default function CategoryForm({ category, away = [], onSave, onClose }: FormProps<Category> & { category: Partial<Category>; away?: Category[] }) {
  const [form, set] = useForm<Draft<Category>>({ type: 'out', icon: 'etiqueta', name: '', budget: 0, ...category })
  const save = (hidden: boolean) => onSave({ ...form, id: form.id ?? newId(), name: form.name.trim(), hidden })
  const fixed = !!category.fixed
  return (
    <Modal title={fixed ? form.name : category.id ? 'Editar categoria' : 'Nova categoria'} onClose={onClose} canSave={!!form.name.trim()} onSubmit={() => save(false)}
      aside={category.id ? ['Tirar da lista', () => onSave({ ...(category as Category), hidden: true })] : undefined}>
      {away.length > 0 && <>
        <h3>Voltar para a lista</h3>
        <div className="tm-box chips" role="group" aria-label="Voltar para a lista">
          {away.map((c) => <button type="button" key={c.id} onClick={() => onSave({ ...c, hidden: false })}><Line name={c.icon} size={16} />{c.name}</button>)}
        </div>
        <h3>Ou criar outra</h3>
      </>}
      <div className="tm-box">
        {!fixed && <><Name form={form} set={set} placeholder="Nome da categoria" />
        <Icons value={form.icon} onChange={(v) => set('icon', v)} options={CATEGORY_ICONS} /></>}
        {form.type === 'out' && <label className="tm-row">Limite por mês <Money className="tm-side" label="Limite por mês" value={form.budget} onChange={(v) => set('budget', v)} /></label>}
      </div>
      {form.type === 'out' && <p className="tm-hint">Deixe em R$ 0,00 para não ter limite.{category.id && ' Tirar da lista não apaga: ela continua ao lançar um gasto.'}</p>}
    </Modal>
  )
}
