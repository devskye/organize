import EventModal from '../calendar/EventModal'
import { upcoming } from '../calendar/rules'
import { useCalendar } from '../calendar/useCalendar'
import CardForm from '../finance/CardForm'
import EntryForm from '../finance/EntryForm'
import { GoalForm } from '../finance/GoalForms'
import { useFinance } from '../finance/useFinance'
import HabitModal from '../habits/HabitModal'
import { useHabits } from '../habits/useHabits'
import NoteModal from '../notes/NoteModal'
import { useNotes } from '../notes/useNotes'
import { THIS_MONTH, TODAY } from '../shared/dates'
import TaskModal from '../tasks/TaskModal'
import { useTasks } from '../tasks/useTasks'
import { monthOf, type Hit } from './rules'

// A janela de editar do item achado: a mesma que a tela dele usa
export default function OpenHit({ hit, onClose }: { hit: Hit; onClose: () => void }) {
  const tasks = useTasks(), habits = useHabits(), calendar = useCalendar(), notes = useNotes(), finance = useFinance()
  /** faz a ação e fecha a janela */
  const then = <A extends unknown[]>(action: (...args: A) => void) => (...args: A) => { action(...args); onClose() }

  switch (hit.kind) {
    case 'task': return <TaskModal task={hit.item} onSave={then(tasks.save)} onDelete={then(tasks.remove)} onClose={onClose} />
    case 'habit': return <HabitModal habit={hit.item} onSave={then(habits.save)} onDelete={then(habits.remove)} onClose={onClose} />
    case 'note': return <NoteModal note={hit.item} folders={notes.folders} onSave={then(notes.saveNote)} onDelete={then(notes.removeNote)} onClose={onClose} />
    case 'card': return <CardForm card={hit.item} onSave={then(finance.saveCard)} onDelete={then(finance.removeCard)} onClose={onClose} />
    case 'goal': return <GoalForm goal={hit.item} onSave={then(finance.saveGoal)} onDelete={then(finance.removeGoal)} onClose={onClose} />
    case 'entry': return <EntryForm entry={hit.item} month={monthOf(hit.item, THIS_MONTH)} data={finance.data} onSave={then(finance.saveEntry)} onDelete={then(finance.removeEntry)}
      onEnd={then(finance.endEntry)} onNewCategory={finance.saveCategory} onNewCard={finance.saveCard} onClose={onClose} />
    case 'event': {
      // se repete, abre no próximo dia, para dar para excluir só ele
      const on = hit.item.repeat ? upcoming([hit.item], TODAY, 30).find((e) => e.id === hit.item.id)?.on : undefined
      return <EventModal event={{ ...hit.item, on }} onSave={then(calendar.save)} onDelete={then(calendar.remove)} onSkip={then(calendar.skip)} onEnd={then(calendar.end)} onClose={onClose} />
    }
  }
}
