import { useEffect, useState } from 'react'
import Line from '../components/Line'
import PageIcon from '../components/PageIcon'
import EventModal from '../calendar/EventModal'
import NoteModal from '../notes/NoteModal'
import TaskModal from '../tasks/TaskModal'
import HabitModal from '../habits/HabitModal'
import EntryForm from '../finance/EntryForm'
import { useCalendar } from '../calendar/useCalendar'
import { useNotes } from '../notes/useNotes'
import { useFinance } from '../finance/useFinance'
import { useTasks } from '../tasks/useTasks'
import { useHabits } from '../habits/useHabits'
import { THIS_MONTH, TODAY } from '../shared/dates'

const OPTIONS = [['tarefa', 'Tarefa', 'tarefas'], ['compromisso', 'Compromisso', 'agenda'], ['habito', 'Hábito', 'habitos'], ['gasto', 'Gasto', 'financeiro'], ['nota', 'Nota', 'cerebro']] as const
type Kind = (typeof OPTIONS)[number][0]

// Botões embaixo da saudação: cada um abre a janela do que vai ser adicionado, sem sair da Início
export default function QuickAdd({ onTaskDate }: { onTaskDate: (date: string) => void }) {
  const { save: saveTask } = useTasks()
  const { save: saveHabit } = useHabits()
  const { save: saveEvent } = useCalendar()
  const { folders, saveNote } = useNotes()
  const { data: finance, saveEntry, saveCategory, saveCard } = useFinance()
  const [form, setForm] = useState<Kind | ''>('')
  const [saved, setSaved] = useState('') // aviso que aparece por alguns segundos
  const close = () => setForm('')
  const done = (text: string) => { setSaved(text); close() }

  useEffect(() => {
    if (!saved) return
    const timer = setTimeout(() => setSaved(''), 4000)
    return () => clearTimeout(timer)
  }, [saved])

  return (
    <div className="quick">
      {OPTIONS.map(([kind, name, icon]) => (
        <button key={kind} title={`Adicionar ${name.toLowerCase()}`} aria-label={`Adicionar ${name.toLowerCase()}`} onClick={() => setForm(kind)}>
          <PageIcon page={icon} size={26} /><span>{name}</span><Line name="mais" size={14} />
        </button>
      ))}
      <p className="quick-note" role="status" hidden={!saved}>{saved}</p>

      {form === 'tarefa' && <TaskModal task={{}} onClose={close} onSave={(t) => { saveTask(t); if (t.date) onTaskDate(t.date); done('Tarefa salva') }} />}
      {form === 'habito' && <HabitModal habit={{}} onClose={close} onSave={(h) => { saveHabit(h); done('Hábito salvo') }} />}
      {form === 'compromisso' && <EventModal event={{ date: TODAY }} onClose={close} onSave={(e) => { saveEvent(e); done('Compromisso salvo na Agenda') }} />}
      {form === 'gasto' && <EntryForm entry={{ type: 'out' }} month={THIS_MONTH} data={finance} onClose={close}
        onSave={(e) => { saveEntry(e); done(`${e.type === 'in' ? 'Entrada salva' : 'Gasto salvo'} no Financeiro`) }}
        onNewCategory={saveCategory} onNewCard={saveCard} />}
      {form === 'nota' && <NoteModal note={{}} folders={folders} onClose={close} onSave={(n) => { saveNote(n); done('Guardado no Segundo cérebro') }} />}
    </div>
  )
}
