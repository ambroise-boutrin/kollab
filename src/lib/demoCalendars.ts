import type { CalendarApi, CalendarEvent, CalendarLink } from './calendar'

/** Agendas de démo : un Google relié et un Outlook, avec des rendez-vous autour d'aujourd'hui. */
let links: CalendarLink[] = [
  { id: 'cal-g', provider: 'google', label: 'Google · Pro', account: 'moi@exemple.fr', color: '#1A73E8', show: true, push: true, error: null },
  { id: 'cal-o', provider: 'microsoft', label: 'Outlook · Client', account: 'moi@client.fr', color: '#0F6CBD', show: true, push: false, error: null },
]

const pad = (n: number) => String(n).padStart(2, '0')
const day = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const at = (d: Date, h: number, m = 0) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString() }

/** Rendez-vous de la semaine type, répétés chaque semaine. [jour 0=lun, heure, minutes, durée en min, titre, agenda] */
const WEEK: [number, number, number, number, string, string][] = [
  [0, 9, 30, 30, 'Planification', 'cal-g'],
  [0, 14, 0, 90, 'Atelier specs', 'cal-o'],
  [1, 16, 0, 45, 'Café avec Léa', 'cal-g'],
  [2, 10, 0, 60, 'Point client Dupont', 'cal-g'],
  [2, 14, 30, 60, 'Revue de code', 'cal-g'],
  [3, 11, 0, 60, 'Entretien candidat', 'cal-g'],
  [4, 11, 0, 90, 'Démo au client', 'cal-o'],
]

function demoEvents(from: string, to: string): CalendarEvent[] {
  const out: CalendarEvent[] = []
  const d = new Date(`${from}T00:00:00`)
  const end = new Date(`${to}T00:00:00`)
  for (; d < end; d.setDate(d.getDate() + 1)) {
    const dow = (d.getDay() + 6) % 7
    for (const [wd, h, m, len, title, linkId] of WEEK) {
      if (wd !== dow) continue
      const s = at(d, h, m)
      out.push({ id: `${linkId}-${day(d)}-${h}${m}`, linkId, title, start: s, end: new Date(new Date(s).getTime() + len * 60e3).toISOString(), allDay: false })
    }
    if (d.getDate() === 15) out.push({ id: `cal-o-${day(d)}-off`, linkId: 'cal-o', title: 'Facturation client', start: day(d), end: day(d), allDay: true })
  }
  return out
}

export const demoCalendars: CalendarApi = {
  async list() { return links.map((l) => ({ ...l })) },
  async ready() { return { google: true, microsoft: true } },
  async connect(provider) {
    await new Promise((r) => setTimeout(r, 700))
    if (links.some((l) => l.provider === provider)) return
    links.push({ id: `cal-${provider}-${Date.now()}`, provider, label: provider === 'google' ? 'Google' : 'Outlook', account: 'moi@exemple.fr', color: provider === 'google' ? '#1A73E8' : '#0F6CBD', show: true, push: false, error: null })
  },
  async addIcal(url, label) {
    if (!/^(https?|webcal):\/\//i.test(url.trim())) throw new Error('Colle un lien qui commence par https:// ou webcal://')
    links.push({ id: `cal-i-${Date.now()}`, provider: 'ical', label: label || 'Agenda', account: null, color: '#7A7F8E', show: true, push: false, error: null })
  },
  async update(id, patch) { links = links.map((l) => (l.id === id ? { ...l, ...patch } : l)) },
  async remove(id) { links = links.filter((l) => l.id !== id) },
  async events(from, to) {
    const shown = new Set(links.filter((l) => l.show).map((l) => l.id))
    return demoEvents(from, to).filter((e) => shown.has(e.linkId))
  },
  async feedUrl() { return 'https://kollab-tan-nu.vercel.app/agenda/demo.ics' },
  async sync() { await new Promise((r) => setTimeout(r, 500)) },
}
