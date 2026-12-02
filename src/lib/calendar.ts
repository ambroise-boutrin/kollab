/** Agendas reliés : Google, Outlook (Microsoft) et tout agenda par lien iCal (Apple, etc.). */
export type CalendarProvider = 'google' | 'microsoft' | 'ical'

export interface CalendarLink {
  id: string
  provider: CalendarProvider
  /** Nom affiché (« Google · Pro »). */
  label: string
  /** Adresse du compte, quand le service la donne. */
  account: string | null
  color: string
  /** Rendez-vous affichés dans le Planning. */
  show: boolean
  /** Échéances et sprints envoyés dans cet agenda (Google et Outlook). */
  push: boolean
  /** Dernière erreur de lecture, en clair. */
  error: string | null
}

export interface CalendarEvent {
  id: string
  linkId: string
  title: string
  /** Début et fin : AAAA-MM-JJ pour une journée entière, sinon date ISO. */
  start: string
  end: string
  allDay: boolean
}

export interface CalendarApi {
  list(): Promise<CalendarLink[]>
  /** Connexions Google et Outlook prêtes côté serveur. */
  ready(): Promise<{ google: boolean; microsoft: boolean }>
  /** Connexion dans une petite fenêtre, une seule fois. */
  connect(provider: 'google' | 'microsoft'): Promise<void>
  /** Agenda lu par son lien iCal (Apple, Google, Outlook…). */
  addIcal(url: string, label: string): Promise<void>
  update(id: string, patch: Partial<Pick<CalendarLink, 'show' | 'push' | 'label' | 'color'>>): Promise<void>
  remove(id: string): Promise<void>
  /** Rendez-vous des agendas affichés, entre deux dates (AAAA-MM-JJ, fin exclue). */
  events(from: string, to: string): Promise<CalendarEvent[]>
  /** Lien iCal personnel : échéances et sprints de tous ses projets, à ajouter dans n'importe quel agenda. */
  feedUrl(): Promise<string>
  /** Envoie tout de suite échéances et sprints vers les agendas reliés. */
  sync(): Promise<void>
}

export const PROVIDER_NAME: Record<CalendarProvider, string> = { google: 'Google Agenda', microsoft: 'Outlook', ical: 'Lien iCal' }
export const PROVIDER_COLOR: Record<CalendarProvider, string> = { google: '#1A73E8', microsoft: '#0F6CBD', ical: '#7A7F8E' }
/** Couleurs proposées pour un agenda. */
export const CAL_COLORS = ['#1A73E8', '#0F6CBD', '#7A7F8E', '#2E7D4F', '#D98A1C', '#C2407A', '#0E9AA7']

/** webcal:// pour Apple, liens d'ajout directs pour Google et Outlook. */
export function feedTargets(feed: string) {
  const webcal = feed.replace(/^https?:\/\//, 'webcal://')
  return {
    apple: webcal,
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
    outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(feed)}&name=Kollab`,
  }
}
