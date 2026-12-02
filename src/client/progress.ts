import type { ClientView } from '../lib/types'

export type ClientTask = ClientView['tasks'][number]
export type ClientSprint = ClientView['sprints'][number]

/** Les chiffres que voit le client : sprint en cours, % des points, livré, en cours, à venir. */
export function clientProgress(v: Pick<ClientView, 'sprints' | 'tasks'>, today = new Date().toISOString().slice(0, 10)) {
  const sprint = v.sprints.find((s) => s.status === 'active') ?? null
  const scope = sprint ? v.tasks.filter((t) => t.sprintId === sprint.id) : v.tasks
  const weight = (t: ClientTask) => t.points ?? 1
  const total = scope.reduce((n, t) => n + weight(t), 0)
  const done = scope.filter((t) => t.status === 'done').reduce((n, t) => n + weight(t), 0)
  const pct = total ? Math.round((done / total) * 100) : 0
  const daysLeft = sprint ? Math.max(0, Math.round((Date.parse(`${sprint.endsOn}T00:00:00`) - Date.parse(`${today}T00:00:00`)) / 86_400_000)) : null
  const delivered = v.tasks.filter((t) => t.status === 'done').sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))
  const ongoing = v.tasks.filter((t) => t.status === 'doing' || t.status === 'review')
  const upcoming = v.tasks.filter((t) => t.status === 'todo')
  const next = v.sprints.filter((s) => s.status === 'planned' && s.endsOn >= today).sort((a, b) => a.startsOn.localeCompare(b.startsOn))
  return { sprint, pct, daysLeft, delivered, ongoing, upcoming, next }
}

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
/** « 5 déc. » */
export const dayLabel = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00`)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

/** « il y a 5 min », « hier », « lun. 24 » */
export function ago(iso: string | null, now = Date.now()) {
  if (!iso) return ''
  const t = Date.parse(iso)
  const min = Math.round((now - t) / 60_000)
  if (min < 1) return 'à l’instant'
  if (min < 60) return `il y a ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `il y a ${h} h`
  const d = new Date(t)
  const y = new Date(now - 86_400_000)
  if (d.toDateString() === y.toDateString()) return 'hier'
  return `${['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'][d.getDay()]} ${d.getDate()}`
}

/** Adresse publique du lien client (toujours le site web, même depuis l'appli bureau). */
export function clientUrl(token: string, origin: string) {
  return `${origin.replace(/\/$/, '')}/c/${token}`
}
