import { useState } from 'react'
import Line from '../components/Line'
import NoteModal from './NoteModal'
import { FolderForm, FolderView } from './FolderModals'
import { useNotes } from './useNotes'
import type { Folder, Note } from '../types'

interface Props {
  form: Partial<Folder> | null; setForm: (folder: Partial<Folder> | null) => void
}

// `form` é a pasta sendo criada ou editada; fica no App porque o botão "Nova pasta" está no topo
export default function Notes({ form, setForm }: Props) {
  const { notes, folders, saveNote, removeNote, togglePin, saveFolder, removeFolder } = useNotes()
  const [open, setOpen] = useState('') // id da pasta aberta
  const [note, setNote] = useState<Partial<Note> | null>(null) // conteúdo aberto; ao fechar, volta para a pasta
  const folder = folders.find((f) => f.id === open)
  const inside = (id?: string) => notes.filter((n) => n.kind === id)

  const onSaveNote = (n: Note) => {
    saveNote(n)
    setOpen(n.kind) // mostra a pasta em que ficou
    setNote(null)
  }

  return (
    <section className="page active">
      <div className="crumb">Organize / Segundo cérebro</div>
      <div className="page-head"><h1 className="page-title">Segundo cérebro <em>Ideias e reflexões</em></h1></div>

      <div className="sc-folders">
        {folders.map((f) => {
          const count = inside(f.id).length
          return (
            <button className={`sc-col fc-${f.color}`} key={f.id} onClick={() => setOpen(f.id)}>
              <span className="folder">
                <span className="papers"><i /><i /><i /></span>
                <span className="tab" />
                <span className="front">
                  <span className="fcount">{count}</span>
                  <span className="flabel">{f.name}</span>
                  <span className="ficon"><Line name={f.icon} size={18} /></span>
                </span>
              </span>
              <span className="sc-cap">
                <span className="nm">{f.name}</span>
                <small>{count} {count === 1 ? 'nota' : 'notas'}</small>
              </span>
            </button>
          )
        })}
      </div>

      {folder && !note && !form && <FolderView folder={folder} notes={inside(folder.id)} onClose={() => setOpen('')}
        onAdd={() => setNote({ kind: folder.id })} onOpen={setNote} onEdit={() => setForm(folder)}
        onPin={togglePin} />}
      {note && <NoteModal note={note} folders={folders} onSave={onSaveNote} onClose={() => setNote(null)}
        onDelete={(id) => { removeNote(id); setNote(null) }} />}
      {form && <FolderForm folder={form} count={inside(form.id).length} onClose={() => setForm(null)}
        onSave={(f) => { saveFolder(f); setForm(null) }} onDelete={(id) => { removeFolder(id); setForm(null); setOpen('') }} />}
    </section>
  )
}
