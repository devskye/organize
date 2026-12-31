import type { Item } from '../types'

/** Troca o item de mesmo id ou, se for novo, põe no fim */
export const upsert = <T extends Item>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item])
