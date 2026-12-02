import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDialog } from '../components/CalendarDialog'
import { Icon } from '../components/Icon'
import { usePhone } from '../components/Modal'
import { useToast } from '../components/Toast'
import type { CalendarEvent, CalendarLink } from '../lib/calendar'
import { addDays, isoDay } from '../lib/sprints'
import { useStore, useWorkspace } from '../lib/store'
import type { Sprint, Task, TaskStatus } from '../lib/types'
import { TaskDrawer } from './TaskDrawer'
import './planning.css'

const STATUS_COLOR: Record<TaskStatus, string> = { todo: '#5B6275', doing: '#2F6FD0', review: '#B06E0F', done: '#2E7D4F' }
const STATUS_NAME: Record<TaskStatus, string> = { todo: 'À faire', doing: 'En cours', review: 'En revue', done: 'Terminé' }
const LATE = '#B5462E'
const DOW = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim']
const H0 = 7
const H1 = 21
const PX = 42

const toDate = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00`)
const mondayOf = (iso: string) => addDays(iso, -((toDate(iso).getDay() + 6) % 7))
const dayDiff = (a: string, b: string) => Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86400e3)
const monthTitle = (iso: string) => { const s = toDate(iso).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); return s[0].toUpperCase() + s.slice(1) }
const hm = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
/** Jour local d'un rendez-vous (une journée entière garde sa date). */
const eventDay = (e: CalendarEvent) => (e.allDay ? e.start.slice(0, 10) : isoDay(new Date(e.start)))
const dayLabel = (iso: string, today: string) => {
  if (iso === today) return 'Aujourd’hui'
  if (iso === addDays(today, 1)) return 'Demain'
  return toDate(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

function readPref(key: string, fallback: boolean) {
  try { const v = localStorage.getItem(`kollab-planning-${key}`); return v === null ? fallback : v === '1' } catch { return fallback }
}
function writePref(key: string, v: boolean) {
  try { localStorage.setItem(`kollab-planning-${key}`, v ? '1' : '0') } catch { /* ignoré */ }
}

/** Planning : échéances, sprints et rendez-vous des agendas reliés, au mois ou à la semaine. */
export function Planning() {
  const ws = useWorkspace()
  const { backend } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const phone = usePhone()
  const today = isoDay(new Date())
  const [view, setView] = useState<'mois' | 'semaine'>('mois')
  const [cursor, setCursor] = useState(today)
  const [picked, setPicked] = useState(today)
  const [showDue, setShowDue] = useState(() => readPref('due', true))
  const [showSprints, setShowSprints] = useState(() => readPref('sprints', true))
  const [links, setLinks] = useState<CalendarLink[]>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [dialog, setDialog] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)

  // Période affichée : 6 semaines du mois, ou la semaine.
  const monthStart = `${cursor.slice(0, 7)}-01`
  const gridStart = view === 'mois' || phone ? mondayOf(monthStart) : mondayOf(cursor)
  const gridDays = view === 'mois' || phone ? 42 : 7
  const gridEnd = addDays(gridStart, gridDays)

  const loadLinks = useCallback(() => void backend.calendars.list().then(setLinks).catch(() => setLinks([])), [backend])
  useEffect(loadLinks, [loadLinks])

  // Échéances et sprints renvoyés vers Google ou Outlook à l'ouverture du Planning, au plus toutes les 10 minutes.
  const pushing = links.some((l) => l.push)
  useEffect(() => {
    if (!pushing) return
    let last = 0
    try { last = Number(localStorage.getItem('kollab-planning-sync') ?? 0) } catch { /* ignoré */ }
    if (Date.now() - last < 10 * 60e3) return
    try { localStorage.setItem('kollab-planning-sync', String(Date.now())) } catch { /* ignoré */ }
    void backend.calendars.sync().catch(() => undefined)
  }, [pushing, backend])

  const shownKey = links.filter((l) => l.show).map((l) => l.id).join(',')
  useEffect(() => {
    if (!shownKey) return setEvents([])
    let alive = true
    backend.calendars.events(gridStart, gridEnd).then((list) => alive && setEvents(list)).catch((e: unknown) => alive && toast(e instanceof Error ? e.message : 'Agendas indisponibles'))
    return () => { alive = false }
  }, [backend, gridStart, gridEnd, shownKey, toast])

  const color = useMemo(() => new Map(links.map((l) => [l.id, l.color])), [links])
  const linkName = useMemo(() => new Map(links.map((l) => [l.id, l.label])), [links])
  const dueTasks = useMemo(() => (showDue ? ws.tasks.filter((t) => t.dueOn) : []), [ws.tasks, showDue])
  const sprints = useMemo(() => (showSprints ? [...ws.sprints].sort((a, b) => a.startsOn.localeCompare(b.startsOn)) : []), [ws.sprints, showSprints])
  const byDay = useMemo(() => {
    const m = new Map<string, { tasks: Task[]; events: CalendarEvent[] }>()
    const at = (d: string) => m.get(d) ?? (m.set(d, { tasks: [], events: [] }), m.get(d)!)
    for (const t of dueTasks) at(t.dueOn!.slice(0, 10)).tasks.push(t)
    for (const e of events) at(eventDay(e)).events.push(e)
    for (const v of m.values()) v.events.sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start.localeCompare(b.start))
    return m
  }, [dueTasks, events])

  const taskColor = (t: Task) => (t.status !== 'done' && t.dueOn! < today ? LATE : STATUS_COLOR[t.status])
  const open = ws.tasks.find((t) => t.id === openId)

  // À rendre : en retard, puis les 7 prochains jours, sans les tâches terminées.
  const upcoming = ws.tasks
    .filter((t) => t.dueOn && t.status !== 'done' && t.dueOn <= addDays(today, 7))
    .sort((a, b) => a.dueOn!.localeCompare(b.dueOn!))
  const sprintEnds = ws.sprints.filter((s) => s.status !== 'done' && s.endsOn >= today && s.endsOn <= addDays(today, 7))

  function move(n: number) {
    if (view === 'mois' || phone) {
      const d = toDate(monthStart)
      d.setMonth(d.getMonth() + n)
      setCursor(isoDay(d))
    } else setCursor(addDays(cursor, 7 * n))
  }
  function goToday() { setCursor(today); setPicked(today) }
  function toggle(kind: 'due' | 'sprints') {
    if (kind === 'due') { writePref('due', !showDue); setShowDue(!showDue) } else { writePref('sprints', !showSprints); setShowSprints(!showSprints) }
  }
  async function toggleLink(l: CalendarLink) {
    setLinks((ls) => ls.map((x) => (x.id === l.id ? { ...x, show: !l.show } : x)))
    await backend.calendars.update(l.id, { show: !l.show }).catch(() => loadLinks())
  }

  const title = view === 'semaine' && !phone
    ? `${toDate(gridStart).getDate()} – ${toDate(addDays(gridStart, 6)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`
    : monthTitle(monthStart)

  const chip = (t: Task) => (
    <button key={t.id} className="pl-chip task" style={{ ['--c' as string]: taskColor(t) }} title={`${t.title} · ${STATUS_NAME[t.status]}`} onClick={() => setOpenId(t.id)}>
      {t.title}
    </button>
  )
  const evChip = (e: CalendarEvent) => (
    <span key={e.id} className="pl-chip ev" style={{ ['--c' as string]: color.get(e.linkId) ?? '#7A7F8E' }} title={`${e.allDay ? 'Journée' : `${hm(e.start)} – ${hm(e.end)}`} · ${e.title} · ${linkName.get(e.linkId) ?? ''}`}>
      {!e.allDay && <em>{hm(e.start)}</em>}{e.title}
    </span>
  )

  return (
    <div className="page pl-page">
      <div className="pl-head">
        <h1>{title}</h1>
        <span className="pl-arrows">
          <button className="icon-btn" aria-label="Précédent" onClick={() => move(-1)}><Icon name="chevron" size={18} /></button>
          <button className="icon-btn" aria-label="Suivant" onClick={() => move(1)}><Icon name="chevron" size={18} /></button>
        </span>
        <button className="btn small soft" onClick={goToday}>Aujourd’hui</button>
        <span className="pl-spacer" />
        {!phone && <div className="pl-seg" role="radiogroup" aria-label="Vue">
          <button role="radio" aria-checked={view === 'mois'} onClick={() => setView('mois')}>Mois</button>
          <button role="radio" aria-checked={view === 'semaine'} onClick={() => setView('semaine')}>Semaine</button>
          <button role="radio" aria-checked={false} onClick={() => navigate('/feuille-de-route')}>Frise</button>
        </div>}
        <button className="btn small" onClick={() => setDialog(true)}>{phone ? 'Agendas' : 'Relier un agenda'}</button>
      </div>

      {phone ? (
        <PhoneView
          gridStart={gridStart} monthStart={monthStart} today={today} picked={picked} setPicked={setPicked}
          byDay={byDay} sprints={sprints} color={color} linkName={linkName} taskColor={taskColor} openTask={setOpenId}
        />
      ) : (
        <div className="pl-body">
          {view === 'mois'
            ? <MonthGrid gridStart={gridStart} monthStart={monthStart} today={today} byDay={byDay} sprints={sprints} chip={chip} evChip={evChip} />
            : <WeekGrid gridStart={gridStart} today={today} byDay={byDay} sprints={sprints} chip={chip} evChip={evChip} color={color} linkName={linkName} />}

          <aside className="pl-aside">
            <section>
              <h2>À rendre</h2>
              {upcoming.length === 0 && sprintEnds.length === 0 && <p className="muted pl-empty">Rien dans les 7 prochains jours.</p>}
              <div className="pl-due">
                {[...upcoming.map((t) => ({ d: t.dueOn!, t })), ...sprintEnds.map((s) => ({ d: s.endsOn, s }))]
                  .sort((a, b) => a.d.localeCompare(b.d))
                  .slice(0, 7)
                  .map((x) => {
                    const late = x.d < today
                    const c = 't' in x && x.t ? (late ? LATE : STATUS_COLOR[x.t.status]) : 'var(--accent)'
                    const sub = 't' in x && x.t
                      ? late ? `En retard de ${dayDiff(x.d, today)} jour${dayDiff(x.d, today) > 1 ? 's' : ''}` : STATUS_NAME[x.t.status]
                      : 'Fin du sprint'
                    return (
                      <button key={'t' in x && x.t ? x.t.id : (x as { s: Sprint }).s.id} className="pl-due-item" style={{ ['--c' as string]: c }} onClick={() => ('t' in x && x.t ? setOpenId(x.t.id) : navigate('/sprints'))}>
                        <span className="pl-date"><small>{DOW[(toDate(x.d).getDay() + 6) % 7]}</small><b>{toDate(x.d).getDate()}</b></span>
                        <span className="pl-due-text"><b>{'t' in x && x.t ? x.t.title : (x as { s: Sprint }).s.name}</b><i>{sub}</i></span>
                      </button>
                    )
                  })}
              </div>
            </section>
            <section>
              <h2>Afficher</h2>
              <label className="pl-check" style={{ ['--c' as string]: 'var(--accent)' }}><input type="checkbox" checked={showDue} onChange={() => toggle('due')} /><span />Échéances des tâches</label>
              <label className="pl-check" style={{ ['--c' as string]: '#7D70F0' }}><input type="checkbox" checked={showSprints} onChange={() => toggle('sprints')} /><span />Sprints</label>
              {links.map((l) => (
                <label key={l.id} className="pl-check" style={{ ['--c' as string]: l.color }}>
                  <input type="checkbox" checked={l.show} onChange={() => void toggleLink(l)} /><span />{l.label}
                  {l.push && <small>envoi</small>}
                </label>
              ))}
              {links.length === 0 && <button className="pl-add" onClick={() => setDialog(true)}>+ Relier Google, Outlook ou Apple</button>}
            </section>
          </aside>
        </div>
      )}

      {dialog && <CalendarDialog links={links} onChange={loadLinks} onClose={() => setDialog(false)} />}
      {open && <TaskDrawer task={open} onClose={() => setOpenId(null)} />}
    </div>
  )
}

type DayMap = Map<string, { tasks: Task[]; events: CalendarEvent[] }>

/** Sprints d'une semaine, en bandes sur des lignes séparées quand ils se chevauchent. */
function sprintBands(sprints: Sprint[], wStart: string) {
  const wEnd = addDays(wStart, 6)
  return sprints
    .filter((s) => s.startsOn <= wEnd && s.endsOn >= wStart)
    .map((s, lane) => ({ s, lane, a: Math.max(0, dayDiff(wStart, s.startsOn)), b: Math.min(6, dayDiff(wStart, s.endsOn)), first: s.startsOn >= wStart }))
}

function MonthGrid({ gridStart, monthStart, today, byDay, sprints, chip, evChip }: {
  gridStart: string; monthStart: string; today: string; byDay: DayMap; sprints: Sprint[]
  chip: (t: Task) => ReactNode; evChip: (e: CalendarEvent) => ReactNode
}) {
  const month = monthStart.slice(0, 7)
  return (
    <div className="pl-card pl-month">
      <div className="pl-dow">{DOW.map((d) => <span key={d}>{d}</span>)}</div>
      {Array.from({ length: 6 }, (_, w) => {
        const wStart = addDays(gridStart, w * 7)
        const bands = sprintBands(sprints, wStart)
        return (
          <div key={wStart} className="pl-week" style={{ ['--lanes' as string]: bands.length }}>
            {Array.from({ length: 7 }, (_, i) => {
              const d = addDays(wStart, i)
              const it = byDay.get(d)
              const all = [...(it?.tasks.map(chip) ?? []), ...(it?.events.map(evChip) ?? [])]
              const max = Math.max(1, 3 - bands.length)
              return (
                <div key={d} className={`pl-cell${d.slice(0, 7) !== month ? ' out' : ''}${d === today ? ' today' : ''}`}>
                  <span className="pl-n"><span>{toDate(d).getDate()}</span></span>
                  <div className="pl-lanes" />
                  {all.slice(0, max)}
                  {all.length > max && <span className="pl-more">+{all.length - max}</span>}
                </div>
              )
            })}
            {bands.map(({ s, lane, a, b, first }) => (
              <span key={s.id} className={`pl-band ${s.status}`} style={{ left: `calc(${a} * 100% / 7 + 4px)`, width: `calc(${b - a + 1} * 100% / 7 - 8px)`, top: 28 + lane * 19 }} title={`${s.name}${s.goal ? ` · ${s.goal}` : ''}`}>
                {first && s.goal ? `${s.name} · ${s.goal}` : s.name}
              </span>
            ))}
          </div>
        )
      })}
    </div>
  )
}

function WeekGrid({ gridStart, today, byDay, sprints, chip, evChip, color, linkName }: {
  gridStart: string; today: string; byDay: DayMap; sprints: Sprint[]
  chip: (t: Task) => ReactNode; evChip: (e: CalendarEvent) => ReactNode
  color: Map<string, string>; linkName: Map<string, string>
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(gridStart, i))
  const bands = sprintBands(sprints, gridStart)
  const now = new Date()
  const nowY = (now.getHours() + now.getMinutes() / 60 - H0) * PX
  return (
    <div className="pl-card pl-wk">
      <div className="pl-wrow pl-whead">
        <span />
        {days.map((d, i) => <span key={d} className={d === today ? 'today' : ''}>{DOW[i]}<b>{toDate(d).getDate()}</b></span>)}
      </div>
      {bands.length > 0 && (
        <div className="pl-wrow pl-wsprints">
          <span className="pl-wlab">Sprint</span>
          {bands.map(({ s, a, b }) => (
            <span key={s.id} className={`pl-band static ${s.status}`} style={{ gridColumn: `${a + 2} / ${b + 3}` }}>{s.name}{s.goal ? ` · ${s.goal}` : ''}</span>
          ))}
        </div>
      )}
      <div className="pl-wrow pl-allday">
        <span className="pl-wlab">Journée</span>
        {days.map((d) => {
          const it = byDay.get(d)
          return <div key={d}>{it?.tasks.map(chip)}{it?.events.filter((e) => e.allDay).map(evChip)}</div>
        })}
      </div>
      <div className="pl-hours-scroll">
        <div className="pl-wrow pl-hours" style={{ height: (H1 - H0) * PX }}>
          <div className="pl-hlab">{Array.from({ length: H1 - H0 }, (_, i) => <span key={i} style={{ top: i * PX }}>{H0 + i}:00</span>)}</div>
          {days.map((d) => (
            <div key={d} className={`pl-col${d === today ? ' today' : ''}`} style={{ backgroundSize: `100% ${PX}px` }}>
              {byDay.get(d)?.events.filter((e) => !e.allDay).map((e) => {
                const s = new Date(e.start)
                const en = new Date(e.end)
                const top = Math.max(0, (s.getHours() + s.getMinutes() / 60 - H0) * PX)
                const h = Math.max(20, ((en.getTime() - s.getTime()) / 36e5) * PX - 3)
                return (
                  <span key={e.id} className="pl-evt" style={{ top, height: h, ['--c' as string]: color.get(e.linkId) ?? '#7A7F8E' }} title={`${hm(e.start)} – ${hm(e.end)} · ${e.title}`}>
                    <b>{e.title}</b>
                    {h > 34 && <i>{hm(e.start)} · {linkName.get(e.linkId)}</i>}
                  </span>
                )
              })}
              {d === today && nowY > 0 && nowY < (H1 - H0) * PX && <i className="pl-now" style={{ top: nowY }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function PhoneView({ gridStart, monthStart, today, picked, setPicked, byDay, sprints, color, linkName, taskColor, openTask }: {
  gridStart: string; monthStart: string; today: string; picked: string; setPicked: (d: string) => void; byDay: DayMap; sprints: Sprint[]
  color: Map<string, string>; linkName: Map<string, string>; taskColor: (t: Task) => string; openTask: (id: string) => void
}) {
  const month = monthStart.slice(0, 7)
  // Jour choisi puis les 6 suivants, seulement ceux qui ont quelque chose.
  const list = Array.from({ length: 7 }, (_, i) => addDays(picked, i)).filter((d, i) => i === 0 || byDay.get(d))
  const sprintOf = (d: string) => sprints.find((s) => s.startsOn <= d && s.endsOn >= d)
  return (
    <div className="pl-phone">
      <div className="pl-mini">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} className="pl-mini-h">{d}</span>)}
        {Array.from({ length: 42 }, (_, i) => {
          const d = addDays(gridStart, i)
          const it = byDay.get(d)
          const dots = [...(it?.tasks.map((t) => taskColor(t)) ?? []), ...(it?.events.map((e) => color.get(e.linkId) ?? '#7A7F8E') ?? [])].slice(0, 3)
          const sp = sprintOf(d)
          return (
            <button key={d} className={`pl-mini-d${d.slice(0, 7) !== month ? ' out' : ''}${d === today ? ' today' : ''}${d === picked ? ' picked' : ''}`} onClick={() => setPicked(d)}>
              {toDate(d).getDate()}
              <span className="pl-dots">{dots.map((c, j) => <i key={j} style={{ background: c }} />)}</span>
              <span className={`pl-mini-sp${sp ? ` ${sp.status}` : ''}`} />
            </button>
          )
        })}
      </div>
      <div className="pl-agenda">
        {list.map((d) => {
          const it = byDay.get(d)
          const sp = sprintOf(d)
          return (
            <section key={d}>
              <h3 className={d === today ? 'today' : ''}>{dayLabel(d, today)}{sp && <small> · {sp.name}</small>}</h3>
              {!it && <p className="muted pl-empty">Rien ce jour-là.</p>}
              {it?.tasks.map((t) => (
                <button key={t.id} className="pl-item" style={{ ['--c' as string]: taskColor(t) }} onClick={() => openTask(t.id)}>
                  <b>Échéance</b><span>{t.title}<i>{STATUS_NAME[t.status]}</i></span>
                </button>
              ))}
              {it?.events.map((e) => (
                <div key={e.id} className="pl-item" style={{ ['--c' as string]: color.get(e.linkId) ?? '#7A7F8E' }}>
                  <b>{e.allDay ? 'Journée' : hm(e.start)}</b><span>{e.title}<i>{linkName.get(e.linkId)}</i></span>
                </div>
              ))}
            </section>
          )
        })}
      </div>
    </div>
  )
}
