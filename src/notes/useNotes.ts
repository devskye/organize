import { useLista } from '../api/context'
import { FIXED } from './rules'

export function useNotes() {
  const notas = useLista('notas')
  const pastas = useLista('pastas')
  return {
    notes: notas.list, saveNote: notas.save, removeNote: notas.remove,
    togglePin: (id: string) => notas.patch(id, (n) => ({ ...n, pinned: !n.pinned })),
    folders: [...FIXED, ...pastas.list], saveFolder: pastas.save,
    /** o que estava na pasta vai para Notas; nada se perde */
    removeFolder: (id: string) => {
      notas.edit((all) => all.map((n) => (n.kind === id ? { ...n, kind: 'nota' } : n)))
      pastas.remove(id)
    },
  }
}
