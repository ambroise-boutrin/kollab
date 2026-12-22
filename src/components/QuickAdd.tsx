import { useEffect, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { TaskDrawer } from '../pages/TaskDrawer'
import { newId } from '../lib/backend'
import { NEW_TASK, TASK_CREATED, sayCreated } from '../lib/newTask'
import { activeSprint } from '../lib/sprints'
import { useStore, useWorkspace } from '../lib/store'
import { STATUSES, type Task, type TaskKind, type TaskStatus } from '../lib/types'
import { Modal, usePhone } from './Modal'
import { useToast } from './Toast'

const HEAD: Record<TaskStatus, string> = { todo: 'Nouvelle tâche', doing: 'Nouvelle tâche en cours', review: 'Nouvelle tâche en revue', done: 'Nouvelle tâche' }

/**
 * Téléphone : noter une tâche ou un bug depuis n'importe quel écran.
 * Un titre suffit ; « Plus de détails » ouvre la fiche complète avec ce qui est déjà écrit.
 */
export function QuickAdd() {
  const ws = useWorkspace()
  const { user, backend, createTask, deleteTask } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const phone = usePhone()
  const me = user?.id ?? 'me'
  const readOnly = ws.members.find((m) => m.id === me)?.role === 'guest'
  const [status, setStatus] = useState<TaskStatus | null>(null)
  // Gardé si on ferme sans créer : rien de ce qui est écrit ne se perd.
  const [title, setTitle] = useState('')
  const [full, setFull] = useState<Task | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const sprint = activeSprint(ws)
  // Depuis « Mes tâches », la tâche est pour moi, sinon elle ne serait pas dans la liste.
  const params = new URLSearchParams(search)
  const mine = pathname === '/tableau' && (params.get('moi') === '1' || params.get('qui') === me)
  const name = title.replace(/\s+/g, ' ').trim()

  useEffect(() => {
    if (!phone) return
    const onNew = (e: Event) => {
      if (readOnly) return toast('Ton rôle est en lecture seule')
      // Le champ reçoit le focus pendant l'appui : c'est la condition d'iOS pour ouvrir le clavier.
      flushSync(() => setStatus((e as CustomEvent<TaskStatus | undefined>).detail ?? 'todo'))
      field.current?.focus()
    }
    const onCreated = () => setTitle('')
    window.addEventListener(NEW_TASK, onNew)
    window.addEventListener(TASK_CREATED, onCreated)
    return () => {
      window.removeEventListener(NEW_TASK, onNew)
      window.removeEventListener(TASK_CREATED, onCreated)
    }
  }, [phone, readOnly, toast])

  // Le champ grandit avec le titre.
  useEffect(() => {
    const el = field.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [title, status])

  function create(kind: TaskKind) {
    if (!name || !status) return
    const id = newId()
    const saving = createTask({ id, title: name, kind, status, assigneeIds: mine ? [me] : [] })
    setStatus(null)
    sayCreated(id)
    toast(kind === 'bug' ? 'Bug créé' : 'Tâche créée', { label: 'Voir', run: () => navigate(`/tableau?tache=${id}`) })
    if (mine) void backend.notifyDiscord({ type: 'task_assigned', taskTitle: name, assignee: ws.members.find((m) => m.id === me)?.name ?? '' })
    saving.catch((e: unknown) => {
      // Refusée par le serveur : on retire la tâche de l'écran et on rend le titre.
      setTitle(name)
      void deleteTask(id).catch(() => undefined)
      toast(e instanceof Error ? e.message : 'Création impossible')
    })
  }

  function details() {
    setFull({ id: 'nouvelle', title: name, description: '', status: status ?? 'todo', kind: 'feature', points: null, assigneeIds: mine ? [me] : [], prUrl: null, position: 0, createdAt: '', sprintId: sprint?.id ?? null })
    setStatus(null)
  }

  if (!phone) return null
  return (
    <>
      {status && (
        <Modal title={HEAD[status]} onClose={() => setStatus(null)}>
          <form className="qa" onSubmit={(e: FormEvent) => { e.preventDefault(); create('feature') }}>
            <textarea
              ref={field}
              className="input qa-title"
              rows={1}
              maxLength={200}
              enterKeyHint="done"
              placeholder="Titre de la tâche ou du bug"
              aria-label="Titre"
              value={title}
              onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); create('feature') } }}
            />
            <p className="qa-where">{sprint?.name ?? 'Tableau'} · {STATUSES.find((s) => s.id === status)?.label.toLowerCase()}{mine ? ' · pour toi' : ''}</p>
            <div className="qa-actions">
              <button type="button" className="btn bug" disabled={!name} onClick={() => create('bug')}>Créer un bug</button>
              <button className="btn" disabled={!name}>Créer la tâche</button>
            </div>
            <button type="button" className="qa-more" onClick={details}>Plus de détails</button>
          </form>
        </Modal>
      )}
      {full && <TaskDrawer task={full} isNew onClose={() => setFull(null)} />}
    </>
  )
}
