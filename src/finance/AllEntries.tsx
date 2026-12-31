import { useState } from 'react'
import Line from '../components/Line'
import Modal, { Choice } from '../components/Modal'
import Select from '../components/Select'
import { monthName } from '../shared/dates'
import { money } from '../shared/money'
import EntryRow from './EntryRow'
import { Waiting } from './Blank'
import { useSearch } from './calc'
import { NO_FILTER, type EntryFilter } from './rules'
import type { Edit, Pay } from './modals'
import type { Finance } from '../types'

const YEAR = 'year'

// Janela "Ver todos": busca e filtros nos lançamentos do mês ou dos últimos 12 meses
export default function AllEntries({ data, month, edit, pay, onClose }: { data: Finance; month: string; edit: Edit; pay: Pay; onClose: () => void }) {
  const [filter, setFilter] = useState(NO_FILTER)
  const [period, setPeriod] = useState(month)
  const set = (change: Partial<EntryFilter>) => setFilter((f) => ({ ...f, ...change }))
  const { search, type, category, status } = filter
  const { result, error, retry } = useSearch(month, period === YEAR ? 12 : 1, filter)
  const { items: found, total } = result ?? { items: [], total: 0 }
  const filtering = search !== '' || type !== 'all' || category !== 'all' || status !== 'all'
  return (
    <Modal title="Lançamentos" onClose={onClose} onSubmit={onClose} canSave saveLabel="Fechar" backLabel="">
      <label className="fn-search"><Line name="busca" size={17} />
        <input data-focus type="search" placeholder="Buscar por nome, categoria ou valor" aria-label="Buscar lançamentos" value={search}
          onChange={(e) => set({ search: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }} />
      </label>
      <Choice label="Tipo" value={type} onChange={(v) => set({ type: v })} options={[['all', 'Todos'], ['in', 'Entradas'], ['out', 'Saídas']]} />
      <div className="fn-filters">
        <Select label="Período" value={period} onChange={setPeriod} options={[[month, monthName(month)], [YEAR, '12 meses']]} />
        <Select label="Categoria" value={category} onChange={(v) => set({ category: v })}
          options={[['all', 'Categorias'], ...data.categories.map((c) => [c.id, c.name] as const), ['', 'Sem categoria']]} />
        <Select label="Situação" value={status} onChange={(v) => set({ status: v })} options={[['all', 'Situação'], ['paid', 'Pago ou recebido'], ['open', 'Pendente'], ['card', 'No cartão']]} />
      </div>
      <div className="fn-found">
        <span aria-live="polite">{result && <>{found.length} {found.length === 1 ? 'item' : 'itens'}{found.length > 0 && ` · ${total < 0 ? '- ' : '+ '}${money(Math.abs(total))}`}</>}</span>
        {filtering && <button type="button" onClick={() => setFilter(NO_FILTER)}>Limpar filtros</button>}
      </div>
      <div className="fn-list">
        {found.map((i) => <EntryRow key={i.key} item={i} data={data} edit={edit} pay={pay} />)}
        {!result && <Waiting error={error} retry={retry} />}
        {result && !found.length && <p className="fn-none">{filtering ? 'Nada encontrado com esses filtros.' : 'Nenhum lançamento neste período.'}</p>}
      </div>
    </Modal>
  )
}
