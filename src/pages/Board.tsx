import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar, AvatarGroup } from '../components/Avatar'
import { useToast } from '../components/Toast'
import { activeSprint, boardTasks, daysLeft, shortDate } from '../lib/sprints'
import { useStore, useWorkspace } from '../lib/store'
import { KINDS, STATUSES, type Task, type TaskStatus } from '../lib/types'
import { TaskDrawer } from './TaskDrawer'
import { usePhone } from '../components/Modal'
import { DueBadge, PrChip } from '../components/TaskExtras'
import { usePrState } from '../lib/prState'
import { ImportDialog } from '../components/ImportDialog'

function TaskCard({ task, onOpen, overlay = false }: { task: Task; onOpen?: () => void; overlay?: boolean }) {
  const { workspace, online } = useStore()
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id, disabled: overlay })
  const people = workspace?.members.filter((m) => task.assigneeIds.includes(m.id)) ?? []
  const pr = usePrState(task.prUrl)
  return (
    <button
      ref={overlay ? undefined : setNodeRef}
      className={`task${isDragging ? ' dragging' : ''}${overlay ? ' overlay' : ''}`}
      data-tour="task"
      onClick={onOpen}
      {...(overlay ? {} : attributes)}
      {...(overlay ? {} : listeners)}
    >
      {task.kind !== 'feature' && <span className={`tag ${task.kind}`}>{KINDS[task.kind]}</span>}
      <span className="task-title">{task.title}</span>
      <span className="task-meta">
        {task.points != null && <span>{task.points} pts</span>}
        <DueBadge task={task} />
        {task.prUrl && <PrChip url={task.prUrl} done={task.status === 'done'} state={pr} />}
        <AvatarGroup members={people} size={24} online={online} />
      </span>
    </button>
  )
}

/** PR liée : numéro, et son état quand on le connaît (fusionnée, tests). */
const NEXT: Record<TaskStatus, TaskStatus | null> = { todo: 'doing', doing: 'review', review: 'done', done: null }
const NEXT_LABEL: Record<TaskStatus, string> = { todo: 'Commencer', doing: 'Envoyer en revue', review: 'Terminer', done: '' }

function Column({ status, label, tasks, onOpen, onAdd, onNext, current }: { status: TaskStatus; label: string; tasks: Task[]; onOpen: (t: Task) => void; onAdd: () => void; onNext: (t: Task) => void; current: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const next = NEXT[status]
  return (
    <section ref={setNodeRef} className={`column${isOver ? ' over' : ''}${current ? ' current' : ''}`} aria-label={label} data-tour="column">
      <div className="column-head">
        {label} <span className="count">{tasks.length}</span>
      </div>
      {tasks.map((t) => (
        <div key={t.id} className="task-wrap">
          <TaskCard task={t} onOpen={() => onOpen(t)} />
          {/* Sur téléphone : l'étape suivante en un geste, sans glisser la carte. */}
          {next && <button className={`task-next next-${next}`} onClick={() => onNext(t)}>{NEXT_LABEL[status]}</button>}
        </div>
      ))}
      {status !== 'done' && (
        <button className="add-task" onClick={onAdd}>+ Ajouter une tâche</button>
      )}
    </section>
  )
}

export function Board() {
  const ws = useWorkspace()
  const all = boardTasks(ws)
  const sprint = activeSprint(ws)
  const { saveTask, backend, user } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const me = user?.id ?? 'me'
  // Filtre par personne : moi (« Mes tâches ») ou un membre choisi dans la rangée d'avatars.
  const who = params.get('qui') ?? (params.get('moi') === '1' ? me : null)
  const mine = who === me
  const tasks = who ? all.filter((t) => t.assigneeIds.includes(who)) : all
  const openId = params.get('tache')
  const canWrite = ws.members.find((m) => m.id === me)?.role !== 'guest'
  const importing = params.get('importer') === '1' && canWrite
  const setImporting = (on: boolean) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (on) next.set('importer', '1')
      else next.delete('importer')
      return next
    }, { replace: true })
  const setOpenId = (id: string | null) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (id) next.set('tache', id)
      else next.delete('tache')
      return next
    }, { replace: true })
  const setWho = (id: string | null) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      next.delete('moi')
      if (id) next.set('qui', id)
      else next.delete('qui')
      return next
    }, { replace: true })
  const setMine = (on: boolean) => setWho(on ? me : null)
  const people = ws.members.filter((m) => all.some((t) => t.assigneeIds.includes(m.id)))
  const [dragId, setDragId] = useState<string | null>(null)
  const phone = usePhone()
  const touch = useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } })
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Au doigt : appui long pour déplacer, sinon on fait défiler le tableau.
    // Téléphone : une seule colonne à l'écran, on change de statut par le bouton de la carte.
    // Pas de glisser-déposer : un doigt posé un peu longtemps ne bloque plus le défilement.
    phone ? null : touch,
    useSensor(KeyboardSensor),
  )

  const byStatus = (s: TaskStatus) => tasks.filter((t) => t.status === s).sort((a, b) => a.position - b.position)
  const dragged = tasks.find((t) => t.id === dragId)
  const open = ws.tasks.find((t) => t.id === openId)
  const [fresh, setFresh] = useState<Task | null>(null)
  // Téléphone : une colonne à la fois, choisie par les onglets ou d'un glissement de doigt.
  const [col, setCol] = useState<TaskStatus>('doing')
  const swipe = useRef<{ x: number; y: number } | null>(null)
  function onTouchStart(e: TouchEvent) {
    const t = e.touches[0]
    swipe.current = { x: t.clientX, y: t.clientY }
  }
  function onTouchEnd(e: TouchEvent) {
    const s = swipe.current
    swipe.current = null
    if (!s || dragId) return
    const t = e.changedTouches[0]
    const dx = t.clientX - s.x
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(t.clientY - s.y) * 1.5) return
    const i = STATUSES.findIndex((x) => x.id === col)
    const j = Math.min(STATUSES.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1)))
    setCol(STATUSES[j].id)
  }
  function moveOn(task: Task) {
    const status = NEXT[task.status]
    if (!status) return
    const last = byStatus(status).at(-1)
    void saveTask({ ...task, status, position: last ? last.position + 1 : 0 })
    if (status === 'done') {
      void backend.notifyDiscord({ type: 'task_done', taskTitle: task.title })
      toast(`« ${task.title} » est terminée`)
    } else toast(`« ${task.title} » passe en ${STATUSES.find((x) => x.id === status)?.label.toLowerCase()}`)
  }

  function onDragStart(e: DragStartEvent) {
    setDragId(String(e.active.id))
  }

  function onDragEnd(e: DragEndEvent) {
    setDragId(null)
    const task = tasks.find((t) => t.id === e.active.id)
    const status = e.over?.id as TaskStatus | undefined
    if (!task || !status || status === task.status) return
    const last = byStatus(status).at(-1)
    void saveTask({ ...task, status, position: last ? last.position + 1 : 0 })
    if (status === 'done') {
      void backend.notifyDiscord({ type: 'task_done', taskTitle: task.title })
      toast(`« ${task.title} » est terminée`)
    }
  }

  function add(status: TaskStatus) {
    // Rien n'est créé avant « Créer la tâche » : pas de tâche vide si on ferme.
    setFresh({ id: 'nouvelle', title: '', description: '', status, kind: 'feature', points: null, assigneeIds: mine ? [me] : [], prUrl: null, position: 0, createdAt: '', sprintId: sprint?.id ?? null })
  }

  useEffect(() => {
    const onNew = () => void add('todo')
    window.addEventListener('kollab:new-task', onNew)
    return () => window.removeEventListener('kollab:new-task', onNew)
  })

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>Tableau</h1>
          {sprint ? (
            <Link to="/sprints" className="board-sprint">
              <b>{sprint.name}</b> · {shortDate(sprint.startsOn)} → {shortDate(sprint.endsOn)} · {daysLeft(sprint)} j restants
            </Link>
          ) : ws.sprints.length > 0 ? (
            <Link to="/sprints" className="board-sprint idle">Pas de sprint en cours · planifier</Link>
          ) : null}
        </div>
        <div className="actions">
          <div className="tabs-seg compact" role="tablist" aria-label="Filtrer">
            <button role="tab" aria-selected={!who} onClick={() => setMine(false)}>Toutes</button>
            <button role="tab" aria-selected={mine} onClick={() => setMine(true)}>Mes tâches · {all.filter((t) => t.assigneeIds.includes(me) && t.status !== 'done').length}</button>
          </div>
          {people.length > 1 && (
            <div className="board-people" role="group" aria-label="Filtrer par personne">
              {people.map((m) => (
                <button key={m.id} aria-pressed={who === m.id} title={`Tâches de ${m.name}`} onClick={() => setWho(who === m.id ? null : m.id)}>
                  <Avatar member={m} size={30} />
                </button>
              ))}
            </div>
          )}
          {canWrite && <button className="btn soft" onClick={() => setImporting(true)}>Importer</button>}
          <button className="btn" data-tour="new-task" onClick={() => void add('todo')}>Nouvelle tâche</button>
        </div>
      </div>

      <div className="board-tabs" role="tablist" aria-label="Colonnes">
        {STATUSES.map((s) => (
          <button key={s.id} role="tab" aria-selected={col === s.id} className={`board-tab st-${s.id}`} onClick={() => setCol(s.id)}>
            <b>{byStatus(s.id).length}</b>
            {s.label}
          </button>
        ))}
      </div>

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDragId(null)}>
        <div className="board" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {STATUSES.map((s) => (
            <Column key={s.id} status={s.id} label={s.label} tasks={byStatus(s.id)} onOpen={(t) => setOpenId(t.id)} onAdd={() => void add(s.id)} onNext={moveOn} current={col === s.id} />
          ))}
        </div>
        <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>{dragged && <TaskCard task={dragged} overlay />}</DragOverlay>
      </DndContext>

      {open && <TaskDrawer task={open} onClose={() => setOpenId(null)} />}
      {fresh && <TaskDrawer task={fresh} isNew onClose={() => setFresh(null)} />}
      {importing && <ImportDialog onClose={() => setImporting(false)} />}
    </div>
  )
}
