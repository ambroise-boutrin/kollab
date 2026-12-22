import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useCall } from '../lib/calls'
import { askNewTask } from '../lib/newTask'
import { NOTE_KINDS } from '../lib/noteKinds'
import { boardTasks } from '../lib/sprints'
import { useStore } from '../lib/store'
import { KINDS, PRESENCE, STATUSES, presenceOf, type DocumentItem, type Member, type Message, type Note, type Task, type TaskStatus } from '../lib/types'
import { ago } from './ActivityFeed'
import { Avatar } from './Avatar'
import { Icon, type IconName } from './Icon'
import { usePhone } from './Modal'
import { openPlans } from './Plans'

type Kind = 'action' | 'page' | 'task' | 'note' | 'file' | 'person' | 'channel' | 'link' | 'message'
type Item = {
  id: string
  kind: Kind
  group: string
  label: string
  hint?: string
  icon?: IconName
  lead?: ReactNode
  /** Chemin ouvert par Entrée (sinon `run`). */
  to?: string
  run?: () => void
  words: string
  task?: Task
  note?: Note
  file?: DocumentItem
  member?: Member
  message?: Message
}

type Filter = 'all' | 'task' | 'note' | 'message' | 'person' | 'channel'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tous les types' },
  { id: 'task', label: 'Tâches' },
  { id: 'note', label: 'Documents et fichiers' },
  { id: 'message', label: 'Messages' },
  { id: 'person', label: 'Personnes' },
  { id: 'channel', label: 'Salons et liens' },
]
const IN_FILTER: Record<Filter, Kind[]> = {
  all: ['action', 'page', 'task', 'note', 'file', 'person', 'channel', 'link', 'message'],
  task: ['task'],
  note: ['note', 'file'],
  message: ['message'],
  person: ['person'],
  channel: ['channel', 'link'],
}

const NEXT: Record<TaskStatus, TaskStatus | null> = { todo: 'doing', doing: 'review', review: 'done', done: null }
const statusLabel = (s: TaskStatus) => STATUSES.find((x) => x.id === s)?.label ?? ''

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
/** Texte d'un message sans la syntaxe des références (« [#Titre](tache:id) » → « #Titre »). */
const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g, ' ').trim()
const size = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} Ko` : `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`)

const RECENT_KEY = 'kollab-recherche-recents'
function loadRecents(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 8) : []
  } catch {
    return []
  }
}
function pushRecent(id: string) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...loadRecents().filter((x) => x !== id)].slice(0, 8)))
  } catch {
    /* stockage indisponible */
  }
}

/** Surligne les mots cherchés, sans tenir compte des accents ni des majuscules. */
function Hl({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>
  const n = norm(text)
  // Le texte normalisé garde la même longueur que l'original pour les lettres latines courantes.
  if (n.length !== text.length) return <>{text}</>
  const marks: [number, number][] = []
  for (const t of terms) {
    let i = n.indexOf(t)
    while (i >= 0 && t) {
      marks.push([i, i + t.length])
      i = n.indexOf(t, i + t.length)
    }
  }
  if (!marks.length) return <>{text}</>
  marks.sort((a, b) => a[0] - b[0])
  const out: ReactNode[] = []
  let at = 0
  for (const [s, e] of marks) {
    if (s < at) continue
    if (s > at) out.push(text.slice(at, s))
    out.push(<mark key={s}>{text.slice(s, e)}</mark>)
    at = e
  }
  out.push(text.slice(at))
  return <>{out}</>
}

/** Extrait centré sur le premier mot trouvé. */
function excerpt(text: string, terms: string[], len = 70) {
  const t = plain(text)
  const n = norm(t)
  const hit = terms.map((x) => n.indexOf(x)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0
  const start = Math.max(0, hit - 24)
  return `${start > 0 ? '…' : ''}${t.slice(start, start + len)}${start + len < t.length ? '…' : ''}`
}

export const openSearch = () => window.dispatchEvent(new Event('kollab:search'))

/** Recherche globale (Ctrl+K ou ⌘K) : grande fenêtre avec aperçu de l'élément choisi. */
export function CommandPalette() {
  const { workspace: ws, backend, user, saveTask, online } = useStore()
  const calls = useCall()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [sel, setSel] = useState(0)
  const [msgs, setMsgs] = useState<Message[]>([])
  const [msgLoading, setMsgLoading] = useState(false)
  const [recents, setRecents] = useState<string[]>([])
  const list = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const me = user?.id ?? 'me'
  const phone = usePhone()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('kollab:search', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('kollab:search', onOpen)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setQ('')
      setFilter('all')
      setSel(0)
      setMsgs([])
      setRecents(loadRecents())
    }
  }, [open])

  const terms = useMemo(() => norm(q).split(/\s+/).filter(Boolean), [q])

  // Messages : cherchés dans la base, après une courte pause de frappe.
  useEffect(() => {
    const term = q.trim()
    if (!open || term.length < 2 || (filter !== 'all' && filter !== 'message')) {
      setMsgs([])
      setMsgLoading(false)
      return
    }
    setMsgLoading(true)
    let gone = false
    const t = setTimeout(() => {
      backend
        .searchMessages(term, filter === 'message' ? 30 : 6)
        .then((r) => !gone && setMsgs(r))
        .catch(() => !gone && setMsgs([]))
        .finally(() => !gone && setMsgLoading(false))
    }, 220)
    return () => {
      gone = true
      clearTimeout(t)
    }
  }, [q, filter, open, backend])

  const items = useMemo<Item[]>(() => {
    if (!ws) return []
    const onBoard = new Set(boardTasks(ws).map((t) => t.id))
    const newTask = () => { if (phone) return void askNewTask(); navigate('/tableau'); setTimeout(() => window.dispatchEvent(new Event('kollab:new-task')), 50) }
    return [
      { id: 'a-task', kind: 'action', group: 'Actions', label: 'Nouvelle tâche', icon: 'plus', run: newTask, words: 'creer ajouter tache' },
      { id: 'a-note', kind: 'action', group: 'Actions', label: 'Nouveau document', icon: 'doc', to: '/documents?nouveau=1', words: 'creer ecrire note texte' },
      { id: 'a-poker', kind: 'action', group: 'Actions', label: 'Lancer un poker planning', icon: 'cards', to: '/sprints?poker=1', words: 'estimer points scrum' },
      { id: 'a-import', kind: 'action', group: 'Actions', label: 'Importer depuis Trello, Notion ou Jira', icon: 'upload', to: '/tableau?importer=1', words: 'import trello notion jira csv json basculer' },
      { id: 'a-invite', kind: 'action', group: 'Actions', label: 'Inviter des membres', icon: 'user', run: () => window.dispatchEvent(new Event('kollab:invite')), words: 'ajouter equipe lien email' },
      { id: 'a-client', kind: 'action', group: 'Actions', label: 'Partager avec un client', icon: 'share', run: () => window.dispatchEvent(new Event('kollab:share-client')), words: 'client lien lecture seule avancement partager externe' },
      { id: 'a-plans', kind: 'action', group: 'Actions', label: 'Offre et paiement', icon: 'sparkle', run: openPlans, words: 'abonnement payer prix equipe fondateur stripe facture carte' },
      { id: 'p-home', kind: 'page', group: 'Pages', label: 'Accueil', icon: 'home', to: '/', words: 'accueil journee' },
      { id: 'p-board', kind: 'page', group: 'Pages', label: 'Tableau', icon: 'board', to: '/tableau', words: 'kanban' },
      { id: 'p-sprints', kind: 'page', group: 'Pages', label: 'Sprints', icon: 'sprint', to: '/sprints', words: 'backlog burndown velocite' },
      { id: 'p-planning', kind: 'page', group: 'Pages', label: 'Planning', icon: 'calendar', to: '/planning', words: 'calendrier agenda echeances google outlook apple ical' },
      { id: 'p-reviews', kind: 'page', group: 'Pages', label: 'Revues', icon: 'pr', to: '/revues', words: 'pull request github' },
      { id: 'p-chat', kind: 'page', group: 'Pages', label: 'Chat', icon: 'chat', to: '/chat', words: 'messages' },
      { id: 'p-docs', kind: 'page', group: 'Pages', label: 'Documents', icon: 'doc', to: '/documents', words: 'fichiers pdf' },
      { id: 'p-team', kind: 'page', group: 'Pages', label: 'Équipe', icon: 'group', to: '/equipe', words: 'membres' },
      { id: 'p-project', kind: 'page', group: 'Pages', label: 'Réglages du projet', icon: 'settings', to: '/projet', words: 'parametres github discord corbeille' },
      ...ws.tasks.map((t): Item => ({
        id: `t-${t.id}`, kind: 'task', group: 'Tâches', label: t.title, task: t,
        to: onBoard.has(t.id) ? `/tableau?tache=${t.id}` : `/sprints?tache=${t.id}`,
        words: `${t.description} ${KINDS[t.kind]} ${t.assigneeIds.map((a) => ws.members.find((m) => m.id === a)?.name ?? '').join(' ')}`,
      })),
      ...ws.notes.map((n): Item => ({ id: `n-${n.id}`, kind: 'note', group: 'Documents', label: n.title, note: n, to: `/documents?note=${n.id}`, words: `${n.preview} ${NOTE_KINDS[n.kind]?.label ?? ''}` })),
      ...ws.documents.map((d): Item => ({ id: `d-${d.id}`, kind: 'file', group: 'Documents', label: d.name, file: d, to: `/documents?fichier=${d.id}`, words: d.mime })),
      ...ws.members.map((m): Item => ({ id: `m-${m.id}`, kind: 'person', group: 'Personnes', label: m.name, member: m, lead: <Avatar member={m} size={26} />, to: '/equipe', words: m.title ?? '' })),
      ...ws.channels.map((c): Item => ({ id: `c-${c.id}`, kind: 'channel', group: 'Salons et liens', label: `#${c.name}`, icon: 'chat', to: `/chat?salon=${c.id}`, words: c.name })),
      ...ws.links.map((l): Item => ({ id: `l-${l.id}`, kind: 'link', group: 'Salons et liens', label: l.title, hint: l.url.replace(/^https?:\/\//, ''), icon: 'link', run: () => window.open(l.url, '_blank', 'noopener'), words: l.url })),
    ]
  }, [ws, navigate, phone])

  const msgItems = useMemo<Item[]>(() => {
    if (!ws) return []
    return msgs.map((m) => {
      const author = ws.members.find((x) => x.id === m.authorId)
      const chan = ws.channels.find((c) => c.id === m.channelId)
      return {
        id: `g-${m.id}`, kind: 'message', group: 'Messages', label: plain(m.body), message: m,
        hint: ago(m.createdAt).replace('il y a ', ''),
        lead: author ? <Avatar member={author} size={26} /> : <span className="cmdk-sq k-chat"><Icon name="chat" size={15} /></span>,
        to: `/chat?salon=${m.channelId}&message=${m.id}`,
        words: `${author?.name ?? m.discord?.name ?? ''} ${chan?.name ?? ''}`,
      }
    })
  }, [msgs, ws])

  const results = useMemo(() => {
    const allowed = IN_FILTER[filter]
    if (!terms.length) {
      if (filter !== 'all') return items.filter((i) => allowed.includes(i.kind)).slice(0, 30)
      const recent = recents.map((id) => items.find((i) => i.id === id)).filter((i): i is Item => !!i).map((i) => ({ ...i, group: 'Récents' }))
      const seen = new Set(recent.map((i) => i.id))
      const mine = items.filter((i) => i.task && i.task.status !== 'done' && i.task.assigneeIds.includes(me) && !seen.has(i.id)).slice(0, 5).map((i) => ({ ...i, group: 'Pour toi' }))
      return [...recent, ...mine, ...items.filter((i) => i.kind === 'page')]
    }
    const scored = items
      .filter((i) => allowed.includes(i.kind))
      .map((i) => {
        const label = norm(i.label)
        const all = `${label} ${norm(i.hint ?? '')} ${norm(i.words)}`
        if (!terms.every((t) => all.includes(t))) return null
        const score = terms.reduce((n, t) => n + (label.startsWith(t) ? 3 : label.includes(t) ? 2 : 1), 0) + (i.kind === 'action' || i.kind === 'page' ? 0.5 : 0)
        return { i, score }
      })
      .filter((x): x is { i: Item; score: number } => !!x)
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((x) => x.i)
    // Les messages viennent après les tâches et documents les plus pertinents.
    return [...scored, ...msgItems]
  }, [items, msgItems, terms, filter, recents, me])

  // Regroupe en gardant l'ordre de pertinence.
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>()
    for (const r of results) m.set(r.group, [...(m.get(r.group) ?? []), r])
    return [...m.entries()]
  }, [results])
  const flat = useMemo(() => groups.flatMap(([, g]) => g), [groups])
  const current = flat[Math.min(sel, flat.length - 1)]

  useEffect(() => setSel(0), [q, filter])
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [sel])

  if (!open || !ws) return null

  function go(i: Item | undefined) {
    if (!i) return
    pushRecent(i.id.startsWith('g-') ? `c-${i.message?.channelId}` : i.id)
    setOpen(false)
    if (i.run) i.run()
    else if (i.to) navigate(i.to)
  }

  function primary(i: Item | undefined) {
    const t = i?.task
    if (t && NEXT[t.status]) {
      void saveTask({ ...t, status: NEXT[t.status]! })
      return
    }
    go(i)
  }

  const quick: { label: string; icon: IconName; cls: string; id: string }[] = [
    { id: 'a-task', label: 'Nouvelle tâche', icon: 'plus', cls: 'q-accent' },
    { id: 'a-note', label: 'Nouveau document', icon: 'doc', cls: 'q-ok' },
    { id: 'a-poker', label: 'Poker planning', icon: 'cards', cls: 'q-coral' },
    { id: 'a-invite', label: 'Inviter', icon: 'user', cls: 'q-blue' },
  ]

  const loadingMsgs = msgLoading && terms.length > 0 && q.trim().length >= 2

  return createPortal(
    <div className="cmdk-back" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="cmdk cmdk-wide" role="dialog" aria-modal="true" aria-label="Rechercher">
        <div className="cmdk-input">
          <Icon name="search" size={20} />
          <input
            ref={input}
            autoFocus
            value={q}
            placeholder="Chercher dans Kollab"
            aria-label="Rechercher"
            aria-controls="cmdk-list"
            enterKeyHint="search"
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(flat.length - 1, s + 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) }
              else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); primary(current) }
              else if (e.key === 'Enter') { e.preventDefault(); go(current) }
              else if (e.key === 'Escape') setOpen(false)
            }}
          />
          <label className="cmdk-filter">
            <span className="sr-only">Type</span>
            <select value={filter} onChange={(e) => { setFilter(e.target.value as Filter); input.current?.focus() }}>
              {FILTERS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
          <kbd className="cmdk-esc">Échap</kbd>
          <button className="cmdk-cancel" onClick={() => setOpen(false)}>Annuler</button>
        </div>

        <div className="cmdk-body">
          <div className="cmdk-list" id="cmdk-list" role="listbox" ref={list}>
            {!terms.length && filter === 'all' && (
              <div className="cmdk-quick">
                {quick.map((a) => (
                  <button key={a.id} className={`cmdk-qa ${a.cls}`} onClick={() => go(items.find((i) => i.id === a.id))}>
                    <Icon name={a.icon} size={18} />
                    {a.label}
                  </button>
                ))}
              </div>
            )}
            {flat.length === 0 && !loadingMsgs && <p className="cmdk-empty">Rien trouvé pour « {q} ».</p>}
            {groups.map(([g, rows]) => (
              <div key={g} className="cmdk-group">
                <span className="cmdk-group-label">{g}</span>
                {rows.map((i) => {
                  const idx = flat.indexOf(i)
                  return (
                    <button key={`${g}-${i.id}`} role="option" aria-selected={idx === sel} className="cmdk-item" onMouseMove={() => idx !== sel && setSel(idx)} onClick={() => go(i)}>
                      {lead(i)}
                      <span className="cmdk-label">{i.kind === 'message' ? <Hl text={excerpt(i.label, terms, 60)} terms={terms} /> : <Hl text={i.label} terms={terms} />}</span>
                      {tail(i)}
                    </button>
                  )
                })}
              </div>
            ))}
            {loadingMsgs && msgItems.length === 0 && <p className="cmdk-wait">Recherche dans les messages…</p>}
          </div>
          <div className="cmdk-preview" aria-live="polite">
            {current && <div key={current.id} className="cmdk-pv-wrap">{preview(current)}</div>}
          </div>
        </div>
        <div className="cmdk-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> choisir</span>
          <span><kbd>Entrée</kbd> ouvrir</span>
          {current?.task && NEXT[current.task.status] && <span><kbd>{IS_MAC ? '⌘' : 'Ctrl'}</kbd><kbd>Entrée</kbd> passer à {statusLabel(NEXT[current.task.status]!)}</span>}
        </div>
      </div>
    </div>,
    document.body,
  )

  function lead(i: Item) {
    if (i.lead) return <span className="cmdk-ico">{i.lead}</span>
    const k = i.kind === 'task' ? ['k-task', 'board'] : i.kind === 'note' ? ['k-doc', 'doc'] : i.kind === 'file' ? ['k-file', 'upload'] : i.kind === 'channel' ? ['k-chat', 'chat'] : null
    if (k) return <span className="cmdk-ico"><span className={`cmdk-sq ${k[0]}`}><Icon name={k[1] as IconName} size={15} /></span></span>
    return <span className="cmdk-ico">{i.icon && <Icon name={i.icon} size={18} />}</span>
  }

  function tail(i: Item) {
    if (i.task) return <span className={`cmdk-pill st-${i.task.status}`}>{statusLabel(i.task.status)}</span>
    if (i.note) return <span className="cmdk-hint">{NOTE_KINDS[i.note.kind]?.label ?? 'Page'}</span>
    if (i.file) return <span className="cmdk-hint">{size(i.file.size)}</span>
    if (i.member) return <span className="cmdk-hint">{i.member.title}</span>
    return i.hint ? <span className="cmdk-hint">{i.hint}</span> : <span />
  }

  function preview(i: Item) {
    const member = (id: string | null | undefined) => ws!.members.find((m) => m.id === id)
    if (i.task) {
      const t = i.task
      const sprint = ws!.sprints.find((s) => s.id === t.sprintId)
      const people = t.assigneeIds.map(member).filter((m): m is Member => !!m)
      const next = NEXT[t.status]
      const mine = t.assigneeIds.includes(me)
      return (
        <div className="cmdk-pv">
          <div className={`cmdk-band st-${t.status}`}><span>{statusLabel(t.status)}</span><span>{sprint ? sprint.name : 'Backlog'}{t.points != null ? ` · ${t.points} pts` : ''}</span></div>
          <h3><Hl text={t.title} terms={terms} /></h3>
          <dl className="cmdk-props">
            <dt>Personne</dt>
            <dd>{people.length ? people.map((p) => <span key={p.id} className="cmdk-who"><Avatar member={p} size={20} />{p.name}</span>) : <span className="muted">Personne</span>}</dd>
            <dt>Type</dt><dd>{KINDS[t.kind]}</dd>
            {t.dueOn && <><dt>Échéance</dt><dd>{new Date(`${t.dueOn}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</dd></>}
          </dl>
          {t.prUrl && (
            <a className="cmdk-pr" href={t.prUrl} target="_blank" rel="noopener noreferrer">
              <Icon name="pr" size={16} />
              <span>{t.prUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace('/pull/', ' #')}</span>
            </a>
          )}
          {t.description && <p className="cmdk-desc">{plain(t.description).slice(0, 260)}</p>}
          <div className="cmdk-acts">
            <button className="btn small" onClick={() => go(i)}>Ouvrir</button>
            {next && <button className={`btn small${next === 'done' ? ' ok' : ' soft'}`} onClick={() => void saveTask({ ...t, status: next })}>Passer à {statusLabel(next)}</button>}
            {!mine && <button className="btn small soft" onClick={() => void saveTask({ ...t, assigneeIds: [...t.assigneeIds, me] })}>M'attribuer</button>}
          </div>
        </div>
      )
    }
    if (i.note) {
      const n = i.note
      const k = NOTE_KINDS[n.kind]
      const lines = n.preview.split('\n').map((l) => l.trim()).filter(Boolean).slice(n.preview.startsWith(n.title) ? 1 : 0, 9)
      const by = member(n.updatedBy ?? n.createdBy)
      return (
        <div className="cmdk-pv">
          <span className="cmdk-kind" style={{ color: k?.color, background: `color-mix(in srgb, ${k?.color ?? 'var(--accent)'} 12%, transparent)` }}>{k?.label ?? 'Page'}</span>
          <h3><Hl text={n.title} terms={terms} /></h3>
          <p className="muted cmdk-meta">{by ? `${by.name} · ` : ''}modifié {ago(n.updatedAt)}</p>
          <div className="cmdk-doc">{lines.length ? lines.map((l, x) => <p key={x}><Hl text={l} terms={terms} /></p>) : <p className="muted">Document vide.</p>}</div>
          <div className="cmdk-acts"><button className="btn small" onClick={() => go(i)}>Ouvrir</button></div>
        </div>
      )
    }
    if (i.file) {
      const f = i.file
      const by = member(f.uploadedBy)
      return (
        <div className="cmdk-pv">
          <span className="cmdk-big k-file"><Icon name="upload" size={26} /></span>
          <h3><Hl text={f.name} terms={terms} /></h3>
          <dl className="cmdk-props">
            <dt>Taille</dt><dd>{size(f.size)}</dd>
            <dt>Ajouté</dt><dd>{by ? `par ${by.name}, ` : ''}{ago(f.createdAt)}</dd>
          </dl>
          <div className="cmdk-acts"><button className="btn small" onClick={() => go(i)}>Ouvrir</button></div>
        </div>
      )
    }
    if (i.member) {
      const m = i.member
      const p = PRESENCE[presenceOf(m)]
      const isOn = online.includes(m.id)
      return (
        <div className="cmdk-pv cmdk-person">
          <Avatar member={m} size={64} online={isOn} />
          <h3>{m.name}</h3>
          {m.title && <p className="muted cmdk-meta">{m.title}</p>}
          <span className="cmdk-kind" style={{ color: p.color, background: `color-mix(in srgb, ${p.color} 12%, transparent)` }}>{isOn ? p.label : 'Hors ligne'}</span>
          <div className="cmdk-acts">
            {m.id !== me && calls && <button className="btn small ok" onClick={() => { setOpen(false); void calls.start({ targets: [m.id], channelId: null, label: m.name, video: false }) }}><Icon name="phone" size={16} /> Appeler</button>}
            <button className="btn small soft" onClick={() => go(i)}>Voir l'équipe</button>
          </div>
        </div>
      )
    }
    if (i.message) return <MessagePreview m={i.message} terms={terms} onOpen={() => go(i)} />
    return (
      <div className="cmdk-pv cmdk-simple">
        <span className="cmdk-big k-task"><Icon name={i.icon ?? 'search'} size={26} /></span>
        <h3>{i.label}</h3>
        {i.hint && <p className="muted cmdk-meta">{i.hint}</p>}
        <div className="cmdk-acts"><button className="btn small" onClick={() => go(i)}>{i.kind === 'action' ? 'Lancer' : 'Ouvrir'}</button></div>
      </div>
    )
  }
}

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/** Message trouvé, avec les messages juste avant et après. */
function MessagePreview({ m, terms, onOpen }: { m: Message; terms: string[]; onOpen: () => void }) {
  const { backend, workspace: ws } = useStore()
  const [around, setAround] = useState<Message[] | null>(null)
  useEffect(() => {
    let gone = false
    backend.listMessages(m.channelId).then((all) => {
      if (gone) return
      const sorted = [...all].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      const at = sorted.findIndex((x) => x.id === m.id)
      setAround(at < 0 ? [m] : sorted.slice(Math.max(0, at - 2), at + 3))
    }).catch(() => !gone && setAround([m]))
    return () => { gone = true }
  }, [m, backend])
  const chan = ws?.channels.find((c) => c.id === m.channelId)
  return (
    <div className="cmdk-pv">
      <span className="cmdk-kind k-chat">#{chan?.name ?? 'salon'}</span>
      <div className="cmdk-thread">
        {(around ?? [m]).filter((x) => !x.deletedAt).map((x) => {
          const a = ws?.members.find((p) => p.id === x.authorId)
          return (
            <div key={x.id} className={`cmdk-msg${x.id === m.id ? ' hit' : ''}`}>
              {a ? <Avatar member={a} size={26} /> : <span className="cmdk-sq k-chat"><Icon name="chat" size={14} /></span>}
              <div>
                <span className="cmdk-msg-head"><b>{a?.name ?? x.discord?.name ?? 'Quelqu’un'}</b> {ago(x.createdAt)}</span>
                <p>{x.id === m.id ? <Hl text={plain(x.body)} terms={terms} /> : plain(x.body)}</p>
              </div>
            </div>
          )
        })}
      </div>
      <div className="cmdk-acts"><button className="btn small" onClick={onOpen}>Ouvrir dans le chat</button></div>
    </div>
  )
}
