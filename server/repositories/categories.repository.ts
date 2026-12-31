import type { Category } from '../generated/prisma/client.ts'
import type { ItemOf } from '../schemas/data.schema.ts'
import { listRepository, type RowOf } from './list.repository.ts'

type CategoryItem = ItemOf<'categorias'>

export const categoriesRepository = listRepository<CategoryItem, RowOf<Category>>({
  table: (db) => db.category,
  toRow: ({ id, name, type, icon, budget, hidden = false }) => ({ id, name, type, icon, budget, hidden }),
  fromRow: ({ id, name, type, icon, budget, hidden }) => ({ id, name, type: type as CategoryItem['type'], icon, budget, hidden }),
})
