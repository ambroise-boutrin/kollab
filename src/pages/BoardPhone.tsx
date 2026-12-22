import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar, AvatarGroup } from '../components/Avatar'
import { Icon } from '../components/Icon'
import { ImportDialog } from '../components/ImportDialog'
import { DueBadge, PrChip, daysUntil } from '../components/TaskExtras'
import { TASK_CREATED, askNewTask } from '../lib/newTask'
import { usePrState } from '../lib/prState'
import { activeSprint, boardTasks, daysLeft, shortDate } from '../lib/sprints'
import { useStore, useWorkspace } from '../lib/store'
import { KINDS, STATUSES, type Task, type TaskStatus } from '../lib/types'
import { useAdvance } from '../lib/useAdvance'
import { TaskDrawer } from './TaskDrawer'

const NEXT_LABEL: Record<TaskStatus, string> = { todo: 'Commencer', doing: 'Envoyer en revue', review: 'Terminer', done: '' }
const isLate = (t: Task) => !!t.dueOn && t.status !== 'done' && daysUntil(t.dueOn) < 0
const calm = () => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth')

/** Une tâche de la liste : la ligne ouvre la fiche, le bouton de droite la fait avancer d'une étape. */
function Row({ task, place, isNew, onOpen, onNext }: { task: Task; place?: string; isNew: boolean; onOpen: () => void; onNext?: () => void }) {
  const { workspace, online } = useStore()
  const pr = usePrState(task.prUrl)
  const people = workspace?.members.filter((m) => task.assigneeIds.includes(m.id)) ?? []
  return (
    <div id={`tache-${task.id}`} className={`task-wrap st-${task.status}${isNew ? ' is-new' : ''}`}>
      <button className="task" data-tour="task" onClick={onOpen}>
        <span className="task-line">
          <span className="task-title">{task.title}</span>
          <AvatarGroup members={people} size={24} online={online} />
        </span>
        <span className="task-meta">
          {place && <span>{place}</span>}
          {task.kind !== 'feature' && <span className={`task-kind ${task.kind}`}>{KINDS[task.kind]}</span>}
          {task.points != null && <span>{task.points} pts</span>}
          <DueBadge task={task} />
          {task.prUrl && <PrChip url={task.prUrl} done={task.status === 'done'} state={pr} />}
        </span>
      </button>
      {onNext && task.status !== 'done' && (
        <button className={`task-next next-${task.status === 'todo' ? 'doing' : task.status === 'doing' ? 'review' : 'done'}`} aria-label={`${NEXT_LABEL[task.status]} : ${task.title}`} onClick={onNext}>{NEXT_LABEL[task.status]}</button>
      )}
    </div>
  )
}

/**
 * Suit la section affichée et y amène d'un appui.
 * Quand la liste est trop courte pour que les dernières sections montent en haut,
 * leurs repères sont resserrés : tout en bas, c'est toujours la dernière.
 */
function useSections() {
  const [current, setCurrent] = useState<TaskStatus>('todo')
  const [stuck, setStuck] = useState(false)
  const bar = useRef<HTMLElement>(null)
  // Après un appui, on garde la section choisie jusqu'au prochain geste.
  const held = useRef(false)

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const b = bar.current
      if (!b) return
      setStuck(b.getBoundingClientRect().top <= parseFloat(getComputedStyle(b).top) + 0.5)
      if (held.current) return
      const parts = STATUSES.map((s) => document.getElementById(`statut-${s.id}`)).filter((x): x is HTMLElement => !!x)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const starts = parts.map((x) => x.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(x).scrollMarginTop))
      const last = starts.at(-1) ?? 0
      const k = last > max && last > 0 ? Math.max(0, max) / last : 1
      const i = max < 8 ? 0 : starts.reduce((cur, y, n) => (y * k <= window.scrollY + 1 ? n : cur), 0)
      setCurrent(STATUSES[i].id)
    }
    const onScroll = () => { raf ||= requestAnimationFrame(read) }
    const release = () => { held.current = false }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('touchmove', release, { passive: true })
    window.addEventListener('wheel', release, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('touchmove', release)
      window.removeEventListener('wheel', release)
    }
  }, [])

  const jump = useCallback((id: TaskStatus, behavior: ScrollBehavior = calm()) => {
    held.current = true
    setCurrent(id)
    document.getElementById(`statut-${id}`)?.scrollIntoView({ block: 'start', behavior })
  }, [])
  return { current, stuck, bar, jump }
}

/** Tableau sur téléphone : tout le sprint en une seule liste, rangée par statut. */
export function BoardPhone() {
  const ws = useWorkspace()
  const { user } = useStore()
  const advance = useAdvance({ discord: true })
  const [params, setParams] = useSearchParams()
  const { current, stuck, bar, jump } = useSections()
  const me = user?.id ?? 'me'
  const all = boardTasks(ws)
  const sprint = activeSprint(ws)
  const canWrite = ws.members.find((m) => m.id === me)?.role !== 'guest'

  const edit = useCallback((change: (p: URLSearchParams) => void) => setParams((p) => {
    const next = new URLSearchParams(p)
    change(next)
    return next
  }, { replace: true }), [setParams])

  // Filtre : une personne (moi ou un membre), ou seulement les retards.
  const lateOnly = params.get('retard') === '1'
  const who = lateOnly ? null : params.get('qui') ?? (params.get('moi') === '1' ? me : null)
  const filtered = lateOnly || !!who
  const wanted = (t: Task) => (lateOnly ? isLate(t) : !who || t.assigneeIds.includes(who))
  const setWho = useCallback((id: string | null) => edit((p) => {
    p.delete('moi')
    p.delete('retard')
    if (id) p.set('qui', id)
    else p.delete('qui')
  }), [edit])
  const tasks = all.filter(wanted)
  // Un filtre montre aussi ce qui est prévu ailleurs que dans le sprint : le compte des tuiles tombe juste.
  const elsewhere = filtered ? ws.tasks.filter((t) => t.status !== 'done' && wanted(t) && !all.includes(t)) : []
  const forMe = ws.tasks.filter((t) => t.assigneeIds.includes(me) && t.status !== 'done').length
  const people = ws.members.filter((m) => all.some((t) => t.assigneeIds.includes(m.id)))
  const byStatus = (s: TaskStatus) => tasks.filter((t) => t.status === s).sort((a, b) => a.position - b.position)

  const open = ws.tasks.find((t) => t.id === params.get('tache'))
  const setOpenId = (id: string | null) => edit((p) => {
    p.delete('mention')
    if (id) p.set('tache', id)
    else p.delete('tache')
  })
  const importing = params.get('importer') === '1' && canWrite

  // Arrivée depuis une tuile de l'accueil : droit sur la bonne section.
  const target = params.get('statut')
  useEffect(() => {
    const s = STATUSES.find((x) => x.id === target)
    if (s) jump(s.id, 'auto')
  }, [target, jump])

  // Tâche tout juste créée : on y va, et on la surligne un instant.
  const [newId, setNewId] = useState<string | null>(null)
  const shown = useRef<string | null>(null)
  useEffect(() => {
    const on = (e: Event) => setNewId((e as CustomEvent<string>).detail)
    window.addEventListener(TASK_CREATED, on)
    return () => window.removeEventListener(TASK_CREATED, on)
  }, [])
  const fresh = newId ? ws.tasks.find((t) => t.id === newId) : undefined
  const hidden = !!fresh && !wanted(fresh)
  useEffect(() => {
    if (!fresh || shown.current === fresh.id) return
    if (hidden) return setWho(null)
    shown.current = fresh.id
    document.getElementById(`tache-${fresh.id}`)?.scrollIntoView({ block: 'center', behavior: calm() })
  }, [fresh, hidden, setWho])
  useEffect(() => {
    if (!newId) return
    const t = setTimeout(() => setNewId(null), 2600)
    return () => clearTimeout(t)
  }, [newId])

  const row = (t: Task, place?: string) => (
    <Row key={t.id} task={t} place={place} isNew={t.id === newId} onOpen={() => setOpenId(t.id)} onNext={canWrite ? () => advance(t) : undefined} />
  )

  return (
    <div className="page board-page">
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
        {canWrite && <button className="board-import" onClick={() => edit((p) => p.set('importer', '1'))}>Importer</button>}
      </div>

      <div className="board-filters">
        <div className="tabs-seg compact" role="tablist" aria-label="Filtrer">
          <button role="tab" aria-selected={!filtered} onClick={() => setWho(null)}>Toutes</button>
          <button role="tab" aria-selected={who === me} onClick={() => setWho(me)}>Mes tâches · {forMe}</button>
          {lateOnly && <button role="tab" aria-selected>En retard · {tasks.length + elsewhere.length}</button>}
        </div>
        {!lateOnly && people.length > 1 && (
          <div className="board-people" role="group" aria-label="Filtrer par personne">
            {people.map((m) => (
              <button key={m.id} aria-pressed={who === m.id} aria-label={`Tâches de ${m.name}`} onClick={() => setWho(who === m.id ? null : m.id)}>
                <Avatar member={m} size={30} />
              </button>
            ))}
          </div>
        )}
      </div>

      <nav ref={bar} className={`board-tabs${stuck ? ' stuck' : ''}`} aria-label="Aller à un statut">
        {STATUSES.map((s) => (
          <button key={s.id} aria-current={current === s.id ? 'true' : undefined} className={`board-tab st-${s.id}`} onClick={() => jump(s.id)}>
            <b>{byStatus(s.id).length}</b>
            {s.label}
          </button>
        ))}
      </nav>

      <div className="board">
        {STATUSES.map((s) => {
          const list = byStatus(s.id)
          return (
            <section key={s.id} id={`statut-${s.id}`} className="column" aria-label={s.label} data-tour="column">
              <div className="column-head">
                <h2>{s.label}</h2>
                {canWrite && s.id !== 'done' && (
                  <button className="column-add" aria-label={`Ajouter une tâche dans ${s.label}`} onClick={() => askNewTask(s.id)}><Icon name="plus" size={20} /></button>
                )}
              </div>
              <div className="column-list">
                {list.map((t) => row(t))}
                {list.length === 0 && (canWrite && all.length === 0 && s.id === 'todo'
                  ? <button className="column-first" onClick={() => askNewTask('todo')}>Créer la première tâche</button>
                  : <p className="column-empty">Aucune tâche</p>)}
              </div>
            </section>
          )
        })}
        {elsewhere.length > 0 && (
          <section className="column" aria-label="Hors sprint">
            <div className="column-head"><h2>Hors sprint</h2></div>
            <div className="column-list">
              {elsewhere.map((t) => row(t, ws.sprints.find((sp) => sp.id === t.sprintId)?.name ?? 'Backlog'))}
            </div>
          </section>
        )}
      </div>

      {open && <TaskDrawer key={open.id} task={open} onClose={() => setOpenId(null)} />}
      {importing && <ImportDialog onClose={() => edit((p) => p.delete('importer'))} />}
    </div>
  )
}
