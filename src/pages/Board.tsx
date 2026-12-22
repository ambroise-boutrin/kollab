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
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar, AvatarGroup } from '../components/Avatar'
import { useToast } from '../components/Toast'
import { activeSprint, boardTasks, daysLeft, shortDate } from '../lib/sprints'
import { announceDone } from '../lib/announce'
import { useStore, useWorkspace } from '../lib/store'
import { KINDS, STATUSES, type Task, type TaskStatus } from '../lib/types'
import { BoardPhone } from './BoardPhone'
import { TaskDrawer } from './TaskDrawer'
import { usePhone } from '../components/Modal'
import { Icon } from '../components/Icon'
import { DueBadge, PrChip, isLate } from '../components/TaskExtras'
import { usePrState } from '../lib/prState'
import { ImportDialog } from '../components/ImportDialog'

/** Au clavier : Entrée ouvre la fiche, Espace prend et pose la carte, les flèches changent de colonne. */
const KEYS = { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] }
const byColumn: KeyboardCoordinateGetter = (e, { context }) => {
  const step = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? -1 : 0
  const card = context.collisionRect
  if (!step || !card) return undefined
  e.preventDefault()
  const cols = STATUSES.map((s) => context.droppableRects.get(s.id)).filter((r) => r != null)
  const middle = card.left + card.width / 2
  const at = cols.findIndex((r) => middle >= r.left && middle <= r.right)
  const to = cols[at + step]
  return at < 0 || !to ? undefined : { x: to.left + (to.width - card.width) / 2, y: card.top }
}
const HOW_TO_MOVE = 'Entrée ouvre la tâche. Espace la prend, les flèches gauche et droite changent de colonne, Espace la pose, Échap annule.'

function TaskCard({ task, place, onOpen, overlay = false }: { task: Task; place?: string; onOpen?: () => void; overlay?: boolean }) {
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
        {place && <span>{place}</span>}
        <DueBadge task={task} />
        {task.prUrl && <PrChip url={task.prUrl} done={task.status === 'done'} state={pr} />}
        <AvatarGroup members={people} size={24} online={online} />
      </span>
    </button>
  )
}

function Column({ status, label, tasks, placeOf, onOpen, onAdd }: { status: TaskStatus; label: string; tasks: Task[]; placeOf: (t: Task) => string | undefined; onOpen: (t: Task) => void; onAdd?: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <section ref={setNodeRef} className={`column${isOver ? ' over' : ''}`} aria-label={label} data-tour="column">
      <div className="column-head">
        {label} <span className="count">{tasks.length}</span>
      </div>
      {tasks.map((t) => (
        <div key={t.id} className="task-wrap">
          <TaskCard task={t} place={placeOf(t)} onOpen={() => onOpen(t)} />
        </div>
      ))}
      {status !== 'done' && onAdd && (
        <button className="add-task" onClick={onAdd}>+ Ajouter une tâche</button>
      )}
    </section>
  )
}

/** Le tableau : des colonnes sur ordinateur, une seule liste sur téléphone. */
export function Board() {
  return usePhone() ? <BoardPhone /> : <BoardColumns />
}

function BoardColumns() {
  const ws = useWorkspace()
  const all = boardTasks(ws)
  const sprint = activeSprint(ws)
  const { saveTask, patchTask, backend, user } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const me = user?.id ?? 'me'
  // Filtre par personne : moi (« Mes tâches ») ou un membre choisi dans la rangée d'avatars.
  const who = params.get('qui') ?? (params.get('moi') === '1' ? me : null)
  const mine = who === me
  const lateOnly = params.get('retard') === '1'
  const only = STATUSES.find((s) => s.id === params.get('statut')) ?? null
  const wanted = (t: Task) => (!who || t.assigneeIds.includes(who)) && (!lateOnly || isLate(t))
  // Filtrer montre aussi ce qui est prévu hors du sprint : le compte des tuiles de l'accueil tombe juste.
  const elsewhere = who || lateOnly ? ws.tasks.filter((t) => t.status !== 'done' && wanted(t) && !all.includes(t)) : []
  const tasks = [...all.filter(wanted), ...elsewhere]
  const placeOf = (t: Task) => (elsewhere.includes(t) ? ws.sprints.find((sp) => sp.id === t.sprintId)?.name ?? 'Backlog' : undefined)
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
      next.delete('mention')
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
  const clear = (...keys: string[]) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      keys.forEach((k) => next.delete(k))
      return next
    }, { replace: true })
  const people = ws.members.filter((m) => all.some((t) => t.assigneeIds.includes(m.id)))
  const [dragId, setDragId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Au doigt (tablette) : appui long pour déplacer, sinon on fait défiler le tableau.
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { keyboardCodes: KEYS, coordinateGetter: byColumn }),
  )

  const byStatus = (s: TaskStatus) => tasks.filter((t) => t.status === s).sort((a, b) => a.position - b.position)
  const dragged = tasks.find((t) => t.id === dragId)
  const open = ws.tasks.find((t) => t.id === openId)
  const [fresh, setFresh] = useState<Task | null>(null)

  function onDragStart(e: DragStartEvent) {
    setDragId(String(e.active.id))
  }

  function onDragEnd(e: DragEndEvent) {
    setDragId(null)
    const task = tasks.find((t) => t.id === e.active.id)
    const status = e.over?.id as TaskStatus | undefined
    if (!task || !status || status === task.status) return
    const last = byStatus(status).at(-1)
    const { id, status: before, position } = task
    void saveTask({ ...task, status, position: last ? last.position + 1 : 0 })
    if (status === 'done') {
      // Discord attend que le temps d'annuler soit passé.
      const hold = announceDone(backend, task.title)
      toast(`« ${task.title} » est terminée`, { label: 'Annuler', run: () => { hold(); return patchTask(id, { status: before, position }) } })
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
            <button role="tab" aria-selected={!who && !lateOnly && !only} onClick={() => clear('moi', 'qui', 'retard', 'statut')}>Toutes</button>
            <button role="tab" aria-selected={mine} onClick={() => setMine(true)}>Mes tâches · {ws.tasks.filter((t) => t.assigneeIds.includes(me) && t.status !== 'done').length}</button>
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

      {(only || lateOnly) && (
        <div className="board-active" role="status">
          {only && <button className={`st-${only.id}`} aria-label={`Retirer le filtre ${only.label}`} onClick={() => clear('statut')}>{only.label} <Icon name="close" size={14} /></button>}
          {lateOnly && <button className="late" aria-label="Retirer le filtre En retard" onClick={() => clear('retard')}>En retard <Icon name="close" size={14} /></button>}
          <span className="muted">{(only ? byStatus(only.id) : tasks).length} tâche{(only ? byStatus(only.id) : tasks).length > 1 ? 's' : ''}</span>
        </div>
      )}

      {all.length === 0 && canWrite && !who && !lateOnly && (
        <section className="board-first">
          <strong>{ws.tasks.length ? 'Ce sprint est vide' : 'Ton tableau est prêt'}</strong>
          <span className="muted">{ws.tasks.length ? 'Ajoute-y des tâches du backlog, ou crées-en une.' : 'Note ce qu\'il y a à faire, ou reprends tes tâches de Trello, Notion ou Jira.'}</span>
          <div>
            <button className="btn" onClick={() => add('todo')}>{ws.tasks.length ? 'Nouvelle tâche' : 'Créer la première tâche'}</button>
            {ws.tasks.length ? <Link className="btn soft" to="/sprints">Voir le backlog</Link> : <button className="btn soft" onClick={() => setImporting(true)}>Importer</button>}
          </div>
        </section>
      )}

      <DndContext sensors={sensors} accessibility={{ screenReaderInstructions: { draggable: HOW_TO_MOVE } }} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDragId(null)}>
        <div className="board-fit">
          <div className={only ? 'board only' : 'board'}>
            {STATUSES.filter((s) => !only || s === only).map((s) => (
              <Column key={s.id} status={s.id} label={s.label} tasks={byStatus(s.id)} placeOf={placeOf} onOpen={(t) => setOpenId(t.id)} onAdd={canWrite ? () => add(s.id) : undefined} />
            ))}
          </div>
        </div>
        <DragOverlay dropAnimation={{ duration: 180, easing: 'ease' }}>{dragged && <TaskCard task={dragged} place={placeOf(dragged)} overlay />}</DragOverlay>
      </DndContext>

      {open && <TaskDrawer key={open.id} task={open} onClose={() => setOpenId(null)} />}
      {fresh && <TaskDrawer task={fresh} isNew onClose={() => setFresh(null)} />}
      {importing && <ImportDialog onClose={() => setImporting(false)} />}
    </div>
  )
}
