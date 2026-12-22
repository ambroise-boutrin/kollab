import { useToast } from '../components/Toast'
import { boardTasks } from './sprints'
import { useStore, useWorkspace } from './store'
import { announceDone } from './announce'
import type { Task, TaskStatus } from './types'

const NEXT: Record<TaskStatus, TaskStatus | null> = { todo: 'doing', doing: 'review', review: 'done', done: null }
const SAID: Record<TaskStatus, string> = { todo: 'est à faire', doing: 'est en cours', review: 'est en revue', done: 'est terminée' }

/**
 * Fait avancer une tâche d'une étape, le dit, et laisse le temps d'annuler.
 * `discord` : annonce aussi une tâche terminée sur Discord, comme le tableau l'a toujours fait.
 */
export function useAdvance({ discord = false }: { discord?: boolean } = {}) {
  const ws = useWorkspace()
  const { saveTask, patchTask, backend } = useStore()
  const toast = useToast()
  return (task: Task) => {
    const status = NEXT[task.status]
    if (!status) return
    const { id, position } = task
    const before = task.status
    const last = Math.max(-1, ...boardTasks(ws).filter((t) => t.status === status).map((t) => t.position))
    let hold = () => {}
    const undo = () => { hold(); return patchTask(id, { status: before, position }) }
    saveTask({ ...task, status, position: last + 1 }).catch((e: unknown) => {
      // Refusé par le serveur : la tâche reprend sa place à l'écran.
      void undo().catch(() => undefined)
      toast(e instanceof Error ? e.message : 'Changement impossible')
    })
    if (discord && status === 'done') hold = announceDone(backend, task.title)
    toast(`« ${task.title} » ${SAID[status]}`, { label: 'Annuler', run: undo })
  }
}
