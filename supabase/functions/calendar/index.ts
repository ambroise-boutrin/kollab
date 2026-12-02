// Agendas reliés de Kollab, côté serveur. Les accès (jetons Google et Microsoft, liens iCal)
// sont chiffrés dans Supabase Vault et ne quittent jamais cette fonction.
// Déployer sans vérification JWT : /callback et /feed sont appelés sans session (état signé, jeton secret).
// Entrées :
// - POST { action } avec la session : ready, start, ical, events, sync, remove ;
// - GET /callback : retour de Google ou Microsoft après « Autoriser » ;
// - GET /feed/<jeton>.ics : lien iCal personnel (échéances et sprints).
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.45.4'

const SELF = `${Deno.env.get('SUPABASE_URL')}/functions/v1/calendar`
const APP = (Deno.env.get('APP_URL') ?? 'https://kollab-tan-nu.vercel.app/app').replace(/\/$/, '')
const REDIRECT = `${SELF}/callback`
const DEFAULT_TZ = 'Europe/Paris'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const fail = (message: string, status = 400) => json({ error: message }, status)
const go = (to: string) => new Response(null, { status: 302, headers: { Location: to } })
const done = (ok: boolean) => go(`${APP}/?gh-popup=1&p=calendar${ok ? '&github=ok' : '&error=calendar'}`)
const admin = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

type Provider = 'google' | 'microsoft' | 'ical'
type Link = { id: string; user_id: string; provider: Provider; label: string; account: string | null; color: string; show: boolean; push: boolean; remote_calendar_id: string | null }
type Ev = { id: string; linkId: string; title: string; start: string; end: string; allDay: boolean }
type Cfg = { client_id: string; client_secret: string }

// Réglages -------------------------------------------------------------------

async function config(db: SupabaseClient, p: 'google' | 'microsoft'): Promise<Cfg | null> {
  const env = p === 'google'
    ? { client_id: Deno.env.get('GOOGLE_CLIENT_ID'), client_secret: Deno.env.get('GOOGLE_CLIENT_SECRET') }
    : { client_id: Deno.env.get('MICROSOFT_CLIENT_ID'), client_secret: Deno.env.get('MICROSOFT_CLIENT_SECRET') }
  if (env.client_id && env.client_secret) return env as Cfg
  const { data } = await db.rpc('calendar_app_config', { cfg_name: p === 'google' ? 'google_calendar' : 'microsoft_calendar' })
  const c = data as Cfg | null
  return c?.client_id && c.client_secret ? c : null
}

async function key(db: SupabaseClient) {
  const { data } = await db.from('app_secrets').select('value').eq('name', 'calendar_key').maybeSingle()
  return (data?.value as string | undefined) ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
}
async function hmac(db: SupabaseClient, text: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(await key(db)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text)))
  return btoa(String.fromCharCode(...sig)).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' })[c]!)
}
async function makeState(db: SupabaseClient, uid: string, p: string) {
  const payload = `${uid}.${p}.${Date.now()}`
  return `${payload}.${await hmac(db, payload)}`
}
async function readState(db: SupabaseClient, state: string | null) {
  const [uid, p, t, sig] = (state ?? '').split('.')
  if (!uid || !p || !t || !sig || Date.now() - Number(t) > 15 * 60e3) return null
  return (await hmac(db, `${uid}.${p}.${t}`)) === sig ? { uid, provider: p as 'google' | 'microsoft' } : null
}

// OAuth ----------------------------------------------------------------------

const GOOGLE_SCOPES = 'openid email https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.app.created'
const MS_SCOPES = 'offline_access User.Read Calendars.ReadWrite'

function authUrl(p: 'google' | 'microsoft', cfg: Cfg, state: string) {
  if (p === 'google') {
    const q = new URLSearchParams({ client_id: cfg.client_id, redirect_uri: REDIRECT, response_type: 'code', scope: GOOGLE_SCOPES, access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state })
    return `https://accounts.google.com/o/oauth2/v2/auth?${q}`
  }
  const q = new URLSearchParams({ client_id: cfg.client_id, redirect_uri: REDIRECT, response_type: 'code', response_mode: 'query', scope: MS_SCOPES, prompt: 'select_account', state })
  return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${q}`
}

async function tokenCall(p: 'google' | 'microsoft', cfg: Cfg, params: Record<string, string>) {
  const url = p === 'google' ? 'https://oauth2.googleapis.com/token' : 'https://login.microsoftonline.com/common/oauth2/v2.0/token'
  const body = new URLSearchParams({ client_id: cfg.client_id, client_secret: cfg.client_secret, ...(p === 'microsoft' ? { scope: MS_SCOPES } : {}), ...params })
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })
  const j = (await res.json().catch(() => ({}))) as { access_token?: string; refresh_token?: string; error?: string; error_description?: string }
  if (!j.access_token) throw new Error(j.error === 'invalid_grant' ? 'Accès retiré, relie l’agenda à nouveau.' : (j.error_description ?? j.error ?? 'Connexion refusée'))
  return { access: j.access_token, refresh: j.refresh_token ?? null }
}

/** Jeton d'accès frais pour un agenda relié (Microsoft renouvelle aussi le jeton de renouvellement). */
async function accessFor(db: SupabaseClient, link: Link) {
  const p = link.provider as 'google' | 'microsoft'
  const cfg = await config(db, p)
  if (!cfg) throw new Error('Connexion pas encore activée sur Kollab.')
  const { data: refresh } = await db.rpc('calendar_secret_read', { link: link.id })
  if (!refresh) throw new Error('Accès perdu, relie l’agenda à nouveau.')
  const t = await tokenCall(p, cfg, { grant_type: 'refresh_token', refresh_token: refresh as string })
  if (t.refresh && t.refresh !== refresh) await db.rpc('calendar_secret_put', { link: link.id, val: t.refresh })
  return t.access
}

async function callback(db: SupabaseClient, url: URL) {
  const st = await readState(db, url.searchParams.get('state'))
  const code = url.searchParams.get('code')
  if (!st || !code) return done(false)
  const cfg = await config(db, st.provider)
  if (!cfg) return done(false)
  try {
    const t = await tokenCall(st.provider, cfg, { grant_type: 'authorization_code', code, redirect_uri: REDIRECT })
    if (!t.refresh) throw new Error('pas de jeton de renouvellement')
    const me = st.provider === 'google'
      ? await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${t.access}` } }).then((r) => r.json()).then((j: { email?: string }) => j.email ?? null).catch(() => null)
      : await fetch('https://graph.microsoft.com/v1.0/me', { headers: { Authorization: `Bearer ${t.access}` } }).then((r) => r.json()).then((j: { mail?: string; userPrincipalName?: string }) => j.mail ?? j.userPrincipalName ?? null).catch(() => null)
    // Même compte déjà relié : on remplace son accès au lieu d'en ajouter un second.
    const { data: existing } = await db.from('calendar_links').select('id').eq('user_id', st.uid).eq('provider', st.provider).eq('account', me ?? '').maybeSingle()
    let id = existing?.id as string | undefined
    if (!id) {
      const name = st.provider === 'google' ? 'Google' : 'Outlook'
      const { data: row, error } = await db.from('calendar_links').insert({
        user_id: st.uid, provider: st.provider, account: me, label: name, color: st.provider === 'google' ? '#1A73E8' : '#0F6CBD',
      }).select('id').single()
      if (error) throw new Error(error.message)
      id = row.id as string
    }
    const { error } = await db.rpc('calendar_secret_put', { link: id, val: t.refresh })
    if (error) throw new Error(error.message)
    await db.from('calendar_links').update({ last_error: null }).eq('id', id)
    return done(true)
  } catch (e) {
    console.error('calendar callback', e)
    return done(false)
  }
}

// Dates ----------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0')
const dayStr = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
const addDay = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return dayStr(d) }

const WINDOWS_TZ: Record<string, string> = {
  'Romance Standard Time': 'Europe/Paris', 'W. Europe Standard Time': 'Europe/Berlin', 'GMT Standard Time': 'Europe/London',
  'Central Europe Standard Time': 'Europe/Budapest', 'Pacific Standard Time': 'America/Los_Angeles', 'Eastern Standard Time': 'America/New_York',
  'Central Standard Time': 'America/Chicago', 'UTC': 'UTC', 'Customized Time Zone': DEFAULT_TZ,
}
/** Décalage (ms) d'un fuseau à un instant donné. */
function tzOffset(tz: string, at: number) {
  let zone = WINDOWS_TZ[tz] ?? tz
  try { new Intl.DateTimeFormat('en-US', { timeZone: zone }) } catch { zone = DEFAULT_TZ }
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(at)).map((p) => [p.type, p.value]))
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second)
  return asUtc - at
}
/** Heure locale d'un fuseau vers instant UTC. */
function zoned(y: number, mo: number, d: number, h: number, mi: number, s: number, tz: string) {
  const guess = Date.UTC(y, mo, d, h, mi, s)
  const off = tzOffset(tz, guess)
  return guess - tzOffset(tz, guess - off)
}

// iCal (lecture) ---------------------------------------------------------------

type IcsProp = { value: string; params: Record<string, string> }
type IcsDate = { ms: number; allDay: boolean; day: string; tz: string | null; local: number[] }

function unfold(text: string) { return text.replace(/\r?\n[ \t]/g, '') }
function parseProp(line: string): [string, IcsProp] | null {
  const i = line.indexOf(':')
  if (i < 0) return null
  const [name, ...ps] = line.slice(0, i).split(';')
  const params: Record<string, string> = {}
  for (const p of ps) { const [k, v] = p.split('='); if (k && v) params[k.toUpperCase()] = v.replace(/^"|"$/g, '') }
  return [name.toUpperCase(), { value: line.slice(i + 1), params }]
}
function parseDate(p: IcsProp): IcsDate | null {
  const m = p.value.trim().match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/)
  if (!m) return null
  const [y, mo, d] = [+m[1], +m[2] - 1, +m[3]]
  if (!m[4] || p.params.VALUE === 'DATE') return { ms: Date.UTC(y, mo, d), allDay: true, day: `${m[1]}-${m[2]}-${m[3]}`, tz: null, local: [y, mo, d, 0, 0, 0] }
  const [h, mi, s] = [+m[4], +m[5], +m[6]]
  const tz = m[7] ? 'UTC' : (p.params.TZID ?? DEFAULT_TZ)
  const ms = tz === 'UTC' ? Date.UTC(y, mo, d, h, mi, s) : zoned(y, mo, d, h, mi, s, tz)
  return { ms, allDay: false, day: '', tz, local: [y, mo, d, h, mi, s] }
}
const unescape = (s: string) => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim()

const BYDAY: Record<string, number> = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 }

/** Occurrences d'un événement entre from et to (ms), règle de répétition simple comprise. */
function occurrences(start: IcsDate, rrule: string | null, exdates: Set<number>, from: number, to: number, durMs: number): number[] {
  if (!rrule) return start.ms < to && start.ms + Math.max(durMs, 1) > from ? [start.ms] : []
  const r = Object.fromEntries(rrule.split(';').map((x) => x.split('=')).map(([k, v]) => [k.toUpperCase(), v]))
  const freq = r.FREQ
  const interval = Math.max(1, Number(r.INTERVAL ?? 1))
  const count = r.COUNT ? Number(r.COUNT) : Infinity
  const until = r.UNTIL ? (parseDate({ value: r.UNTIL, params: {} })?.ms ?? Infinity) : Infinity
  const days = r.BYDAY ? r.BYDAY.split(',').map((x: string) => BYDAY[x.slice(-2)]).filter((x: number | undefined) => x !== undefined) : null
  const [y, mo, d, h, mi, s] = start.local
  const at = (yy: number, mm: number, dd: number) => (start.allDay ? Date.UTC(yy, mm, dd) : start.tz === 'UTC' ? Date.UTC(yy, mm, dd, h, mi, s) : zoned(yy, mm, dd, h, mi, s, start.tz!))
  const out: number[] = []
  let n = 0
  for (let step = 0; step < 3000 && n < count; step++) {
    let cands: number[] = []
    if (freq === 'DAILY') cands = [at(y, mo, d + step * interval)]
    else if (freq === 'WEEKLY') {
      const base = new Date(Date.UTC(y, mo, d + step * 7 * interval))
      const monday = base.getUTCDate() - ((base.getUTCDay() + 6) % 7)
      const want = days ?? [new Date(Date.UTC(y, mo, d)).getUTCDay()]
      cands = want.map((wd: number) => at(base.getUTCFullYear(), base.getUTCMonth(), monday + ((wd + 6) % 7))).sort((a: number, b: number) => a - b)
    } else if (freq === 'MONTHLY') cands = [at(y, mo + step * interval, d)]
    else if (freq === 'YEARLY') cands = [at(y + step * interval, mo, d)]
    else return start.ms < to && start.ms + durMs > from ? [start.ms] : []
    for (const c of cands) {
      if (c < start.ms) continue
      if (c > until || n >= count) return out
      n++
      if (c >= to) return out
      if (c + Math.max(durMs, 1) > from && !exdates.has(c)) out.push(c)
    }
    if (cands.length && cands[0] >= to) break
  }
  return out
}

function parseIcs(text: string, linkId: string, from: number, to: number): Ev[] {
  const lines = unfold(text).split(/\r?\n/)
  const out: Ev[] = []
  const overridden = new Map<string, Set<number>>()
  const blocks: Map<string, IcsProp[]>[] = []
  let cur: Map<string, IcsProp[]> | null = null
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { cur = new Map(); continue }
    if (line === 'END:VEVENT') { if (cur) blocks.push(cur); cur = null; continue }
    if (!cur) continue
    const p = parseProp(line)
    if (p) cur.set(p[0], [...(cur.get(p[0]) ?? []), p[1]])
  }
  for (const b of blocks) {
    const rid = b.get('RECURRENCE-ID')?.[0]
    const uid = b.get('UID')?.[0]?.value ?? ''
    if (rid) { const d = parseDate(rid); if (d) (overridden.get(uid) ?? overridden.set(uid, new Set()).get(uid)!).add(d.ms) }
  }
  for (const b of blocks) {
    if (b.get('STATUS')?.[0]?.value === 'CANCELLED') continue
    const s = b.get('DTSTART')?.[0]
    const start = s ? parseDate(s) : null
    if (!start) continue
    const e = b.get('DTEND')?.[0]
    const end = e ? parseDate(e) : null
    const dur = end ? end.ms - start.ms : start.allDay ? 86400e3 : 0
    const uid = b.get('UID')?.[0]?.value ?? crypto.randomUUID()
    const ex = new Set<number>(overridden.get(uid) ?? [])
    if (b.get('RECURRENCE-ID')) ex.clear()
    for (const x of b.get('EXDATE') ?? []) for (const v of x.value.split(',')) { const d = parseDate({ value: v, params: x.params }); if (d) ex.add(d.ms) }
    const title = unescape(b.get('SUMMARY')?.[0]?.value ?? 'Occupé') || 'Occupé'
    const rrule = b.get('RECURRENCE-ID') ? null : (b.get('RRULE')?.[0]?.value ?? null)
    for (const ms of occurrences(start, rrule, ex, from, to, dur)) {
      if (start.allDay) {
        const day = dayStr(new Date(ms))
        out.push({ id: `${linkId}:${uid}:${ms}`, linkId, title, start: day, end: addDay(day, Math.max(1, Math.round(dur / 86400e3))), allDay: true })
      } else out.push({ id: `${linkId}:${uid}:${ms}`, linkId, title, start: new Date(ms).toISOString(), end: new Date(ms + dur).toISOString(), allDay: false })
      if (out.length > 2000) return out
    }
  }
  return out
}

async function fetchIcs(url: string) {
  const res = await fetch(url.replace(/^webcal:\/\//i, 'https://'), { headers: { Accept: 'text/calendar, text/plain, */*', 'User-Agent': 'Kollab' }, redirect: 'follow' })
  if (!res.ok) throw new Error(res.status === 404 ? 'Lien introuvable, il a peut-être changé.' : `Lien inaccessible (${res.status}).`)
  const text = await res.text()
  if (!text.includes('BEGIN:VCALENDAR')) throw new Error('Ce lien ne donne pas un agenda iCal.')
  return text
}

// Lecture des rendez-vous ------------------------------------------------------

async function googleEvents(token: string, link: Link, from: string, to: string): Promise<Ev[]> {
  const h = { Authorization: `Bearer ${token}` }
  const list = await fetch('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader&maxResults=50', { headers: h }).then((r) => r.json()) as { items?: { id: string; selected?: boolean; hidden?: boolean }[]; error?: { message: string } }
  if (list.error) throw new Error(list.error.message)
  const cals = (list.items ?? []).filter((c) => c.selected !== false && !c.hidden && c.id !== link.remote_calendar_id).slice(0, 12)
  const out: Ev[] = []
  await Promise.all(cals.map(async (c) => {
    const q = new URLSearchParams({ timeMin: `${from}T00:00:00Z`, timeMax: `${to}T00:00:00Z`, singleEvents: 'true', orderBy: 'startTime', maxResults: '500' })
    const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.id)}/events?${q}`, { headers: h }).then((x) => x.json()) as { items?: { id: string; status?: string; summary?: string; start?: { date?: string; dateTime?: string }; end?: { date?: string; dateTime?: string } }[] }
    for (const e of r.items ?? []) {
      if (e.status === 'cancelled' || !e.start) continue
      const allDay = !!e.start.date
      out.push({
        id: `${link.id}:${c.id}:${e.id}`, linkId: link.id, title: e.summary || 'Occupé', allDay,
        start: allDay ? e.start.date! : new Date(e.start.dateTime!).toISOString(),
        end: allDay ? (e.end?.date ?? addDay(e.start.date!, 1)) : new Date(e.end?.dateTime ?? e.start.dateTime!).toISOString(),
      })
    }
  }))
  return out
}

async function microsoftEvents(token: string, link: Link, from: string, to: string): Promise<Ev[]> {
  const q = new URLSearchParams({ startDateTime: `${from}T00:00:00Z`, endDateTime: `${to}T00:00:00Z`, $top: '500', $select: 'id,subject,start,end,isAllDay,isCancelled' })
  const r = await fetch(`https://graph.microsoft.com/v1.0/me/calendarView?${q}`, { headers: { Authorization: `Bearer ${token}`, Prefer: 'outlook.timezone="UTC"' } }).then((x) => x.json()) as { value?: { id: string; subject?: string; isAllDay?: boolean; isCancelled?: boolean; start: { dateTime: string }; end: { dateTime: string } }[]; error?: { message: string } }
  if (r.error) throw new Error(r.error.message)
  return (r.value ?? []).filter((e) => !e.isCancelled).map((e) => {
    const s = e.start.dateTime.slice(0, 19)
    const en = e.end.dateTime.slice(0, 19)
    return e.isAllDay
      ? { id: `${link.id}:${e.id}`, linkId: link.id, title: e.subject || 'Occupé', allDay: true, start: s.slice(0, 10), end: en.slice(0, 10) }
      : { id: `${link.id}:${e.id}`, linkId: link.id, title: e.subject || 'Occupé', allDay: false, start: `${s}Z`, end: `${en}Z` }
  })
}

/** Une journée entière sur plusieurs jours devient une ligne par jour (31 au plus). */
function spread(list: Ev[]): Ev[] {
  const out: Ev[] = []
  for (const e of list) {
    if (!e.allDay) { out.push(e); continue }
    const n = Math.min(31, Math.max(1, Math.round((Date.parse(`${e.end}T00:00:00Z`) - Date.parse(`${e.start}T00:00:00Z`)) / 86400e3)))
    for (let i = 0; i < n; i++) { const d = addDay(e.start, i); out.push({ ...e, id: `${e.id}:${i}`, start: d, end: addDay(d, 1) }) }
  }
  return out
}

async function events(db: SupabaseClient, uid: string, from: string, to: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || Date.parse(to) - Date.parse(from) > 100 * 86400e3) throw new Error('Période invalide.')
  const { data } = await db.from('calendar_links').select('*').eq('user_id', uid).eq('show', true)
  const out: Ev[] = []
  await Promise.all(((data ?? []) as Link[]).map(async (l) => {
    try {
      let list: Ev[]
      if (l.provider === 'ical') {
        const { data: u } = await db.rpc('calendar_secret_read', { link: l.id })
        list = parseIcs(await fetchIcs(u as string), l.id, Date.parse(`${from}T00:00:00Z`) - 86400e3, Date.parse(`${to}T00:00:00Z`) + 86400e3)
      } else {
        const t = await accessFor(db, l)
        list = l.provider === 'google' ? await googleEvents(t, l, from, to) : await microsoftEvents(t, l, from, to)
      }
      out.push(...spread(list))
      await db.from('calendar_links').update({ last_error: null }).eq('id', l.id)
    } catch (e) {
      await db.from('calendar_links').update({ last_error: e instanceof Error ? e.message.slice(0, 200) : 'Lecture impossible' }).eq('id', l.id)
    }
  }))
  return out
}

// Échéances et sprints de la personne -----------------------------------------

type Item = { key: string; title: string; detail: string; start: string; end: string }
const STATUS: Record<string, string> = { todo: 'À faire', doing: 'En cours', review: 'En revue', done: 'Terminé' }

/** Tâches qui lui sont attribuées avec une échéance, et sprints de ses projets. */
async function items(db: SupabaseClient, uid: string): Promise<Item[]> {
  const { data: mem } = await db.from('group_members').select('group_id, groups(name, deleted_at)').eq('user_id', uid)
  const groups = new Map<string, string>()
  for (const m of (mem ?? []) as unknown as { group_id: string; groups: { name: string; deleted_at: string | null } | null }[]) if (m.groups && !m.groups.deleted_at) groups.set(m.group_id, m.groups.name)
  if (!groups.size) return []
  const ids = [...groups.keys()]
  const since = addDay(dayStr(new Date()), -60)
  const [{ data: tasks }, { data: sprints }] = await Promise.all([
    db.from('tasks').select('id, group_id, title, status, due_on').in('group_id', ids).is('deleted_at', null).not('due_on', 'is', null).gte('due_on', since).contains('assignee_ids', [uid]).limit(500),
    db.from('sprints').select('id, group_id, name, goal, starts_on, ends_on').in('group_id', ids).is('deleted_at', null).gte('ends_on', since).limit(200),
  ])
  const out: Item[] = []
  for (const t of (tasks ?? []) as { id: string; group_id: string; title: string; status: string; due_on: string }[]) {
    if (t.status === 'done') continue
    const d = t.due_on.slice(0, 10)
    out.push({ key: `t${t.id}`, title: t.title, detail: `${groups.get(t.group_id)} · ${STATUS[t.status] ?? ''}\n${APP}/tableau`, start: d, end: addDay(d, 1) })
  }
  for (const s of (sprints ?? []) as { id: string; group_id: string; name: string; goal: string; starts_on: string; ends_on: string }[]) {
    out.push({ key: `s${s.id}`, title: `${s.name} · ${groups.get(s.group_id)}`, detail: `${s.goal ? `${s.goal}\n` : ''}${APP}/sprints`, start: s.starts_on, end: addDay(s.ends_on, 1) })
  }
  return out
}

// Envoi vers Google et Outlook ---------------------------------------------------

/** Identifiant Google valide (base32hex) tiré de la clé Kollab. */
const gId = (k: string) => `kollab${k.toLowerCase().replace(/[^a-v0-9]/g, '')}`

async function pushGoogle(db: SupabaseClient, link: Link, list: Item[]) {
  const token = await accessFor(db, link)
  const h = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  const base = 'https://www.googleapis.com/calendar/v3/calendars'
  let cal = link.remote_calendar_id
  if (cal && (await fetch(`${base}/${encodeURIComponent(cal)}`, { headers: h })).status !== 200) cal = null
  if (!cal) {
    const r = await fetch(base, { method: 'POST', headers: h, body: JSON.stringify({ summary: 'Kollab', description: 'Échéances et sprints de Kollab', timeZone: DEFAULT_TZ }) }).then((x) => x.json()) as { id?: string; error?: { message: string } }
    if (!r.id) throw new Error(r.error?.message ?? 'Agenda Kollab impossible à créer')
    cal = r.id
    await db.from('calendar_links').update({ remote_calendar_id: cal }).eq('id', link.id)
  }
  const url = `${base}/${encodeURIComponent(cal)}/events`
  const existing = await fetch(`${url}?maxResults=2500&showDeleted=false`, { headers: h }).then((x) => x.json()) as { items?: { id: string; summary?: string; description?: string; start?: { date?: string }; end?: { date?: string } }[] }
  const have = new Map((existing.items ?? []).map((e) => [e.id, e]))
  const want = new Set<string>()
  for (const it of list) {
    const id = gId(it.key)
    want.add(id)
    const body = { id, summary: it.title, description: it.detail, start: { date: it.start }, end: { date: it.end }, transparency: 'transparent', reminders: { useDefault: false }, status: 'confirmed' }
    const cur = have.get(id)
    if (cur && cur.summary === it.title && cur.description === it.detail && cur.start?.date === it.start && cur.end?.date === it.end) continue
    let r = await fetch(cur ? `${url}/${id}` : url, { method: cur ? 'PUT' : 'POST', headers: h, body: JSON.stringify(body) })
    // Déjà créé puis supprimé : on le fait revenir.
    if (r.status === 409) r = await fetch(`${url}/${id}`, { method: 'PUT', headers: h, body: JSON.stringify(body) })
    await r.body?.cancel()
  }
  for (const id of have.keys()) if (!want.has(id)) await fetch(`${url}/${id}`, { method: 'DELETE', headers: h }).then((r) => r.body?.cancel())
}

async function pushMicrosoft(db: SupabaseClient, link: Link, list: Item[]) {
  const token = await accessFor(db, link)
  const h = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  const g = 'https://graph.microsoft.com/v1.0/me/calendars'
  let cal = link.remote_calendar_id
  if (cal && (await fetch(`${g}/${cal}`, { headers: h }).then((r) => { void r.body?.cancel(); return r.status })) !== 200) cal = null
  if (!cal) {
    const r = await fetch(g, { method: 'POST', headers: h, body: JSON.stringify({ name: 'Kollab' }) }).then((x) => x.json()) as { id?: string; error?: { message: string } }
    if (!r.id) throw new Error(r.error?.message ?? 'Agenda Kollab impossible à créer')
    cal = r.id
    await db.from('calendar_links').update({ remote_calendar_id: cal }).eq('id', link.id)
  }
  // Rapprochement par titre et dates : on ne recrée que ce qui a changé.
  const existing = await fetch(`${g}/${cal}/events?$top=999&$select=id,subject,start,end`, { headers: { ...h, Prefer: 'outlook.timezone="UTC"' } }).then((x) => x.json()) as { value?: { id: string; subject: string; start: { dateTime: string }; end: { dateTime: string } }[] }
  const sig = (t: string, s: string, e: string) => `${t}|${s.slice(0, 10)}|${e.slice(0, 10)}`
  const have = new Map((existing.value ?? []).map((e) => [sig(e.subject, e.start.dateTime, e.end.dateTime), e.id]))
  const want = new Set<string>()
  for (const it of list) {
    const k = sig(it.title, it.start, it.end)
    want.add(k)
    if (have.has(k)) continue
    await fetch(`${g}/${cal}/events`, {
      method: 'POST', headers: h,
      body: JSON.stringify({ subject: it.title, body: { contentType: 'text', content: it.detail }, isAllDay: true, showAs: 'free', isReminderOn: false, start: { dateTime: `${it.start}T00:00:00`, timeZone: 'UTC' }, end: { dateTime: `${it.end}T00:00:00`, timeZone: 'UTC' } }),
    }).then((r) => r.body?.cancel())
  }
  for (const [k, id] of have) if (!want.has(k)) await fetch(`${g}/${cal}/events/${id}`, { method: 'DELETE', headers: h }).then((r) => r.body?.cancel())
}

async function sync(db: SupabaseClient, uid: string) {
  const { data } = await db.from('calendar_links').select('*').eq('user_id', uid).eq('push', true).neq('provider', 'ical')
  const links = (data ?? []) as Link[]
  if (!links.length) return
  const list = await items(db, uid)
  for (const l of links) {
    try {
      if (l.provider === 'google') await pushGoogle(db, l, list)
      else await pushMicrosoft(db, l, list)
      await db.from('calendar_links').update({ synced_at: new Date().toISOString(), last_error: null }).eq('id', l.id)
    } catch (e) {
      await db.from('calendar_links').update({ last_error: e instanceof Error ? e.message.slice(0, 200) : 'Envoi impossible' }).eq('id', l.id)
    }
  }
}

// Lien iCal Kollab -------------------------------------------------------------

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
/** Plie les lignes à 75 octets, comme le veut le format iCal. */
function fold(line: string) {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const out: string[] = []
  let cur = ''
  for (const ch of line) {
    if (new TextEncoder().encode(cur + ch).length > (out.length ? 74 : 75)) { out.push(cur); cur = '' }
    cur += ch
  }
  out.push(cur)
  return out.join('\r\n ')
}

async function feed(db: SupabaseClient, token: string) {
  const { data } = await db.from('calendar_feeds').select('user_id').eq('token', token).maybeSingle()
  if (!data) return new Response('Lien inconnu', { status: 404 })
  const list = await items(db, data.user_id as string)
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kollab//Planning//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Kollab', `X-WR-TIMEZONE:${DEFAULT_TZ}`, 'REFRESH-INTERVAL;VALUE=DURATION:PT1H', 'X-PUBLISHED-TTL:PT1H']
  for (const it of list) {
    lines.push('BEGIN:VEVENT', `UID:${it.key}@kollab`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${it.start.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${it.end.replace(/-/g, '')}`, `SUMMARY:${esc(it.title)}`, `DESCRIPTION:${esc(it.detail)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return new Response(lines.map(fold).join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'private, max-age=900' } })
}

// Entrées ----------------------------------------------------------------------

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const db = admin()
  const url = new URL(req.url)
  if (req.method === 'GET') {
    if (url.pathname.endsWith('/callback')) return await callback(db, url)
    const m = url.pathname.match(/\/feed\/([a-f0-9]{32,64})(\.ics)?$/)
    if (m) return await feed(db, m[1])
    return new Response('Introuvable', { status: 404 })
  }

  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: me } = await db.auth.getUser(jwt)
  if (!me.user) return fail('Connecte-toi d’abord.', 401)
  const uid = me.user.id
  const body = (await req.json().catch(() => ({}))) as { action?: string; provider?: string; url?: string; label?: string; id?: string; from?: string; to?: string }

  try {
    switch (body.action) {
      case 'ready':
        return json({ google: !!(await config(db, 'google')), microsoft: !!(await config(db, 'microsoft')) })
      case 'start': {
        const p = body.provider === 'microsoft' ? 'microsoft' : body.provider === 'google' ? 'google' : null
        if (!p) return fail('Agenda inconnu.')
        const cfg = await config(db, p)
        if (!cfg) return fail(`La connexion ${p === 'google' ? 'Google Agenda' : 'Outlook'} n’est pas encore activée sur Kollab. Colle plutôt le lien iCal de ton agenda.`, 503)
        return json({ url: authUrl(p, cfg, await makeState(db, uid, p)) })
      }
      case 'ical': {
        const link = (body.url ?? '').trim()
        if (!/^(https?|webcal):\/\/[^\s]+$/i.test(link) || link.length > 2000) return fail('Colle un lien qui commence par https:// ou webcal://')
        await fetchIcs(link)
        const { data: row, error } = await db.from('calendar_links').insert({ user_id: uid, provider: 'ical', label: (body.label ?? '').slice(0, 60) || 'Agenda', color: '#7A7F8E' }).select('id').single()
        if (error) throw new Error(error.message)
        const { error: e2 } = await db.rpc('calendar_secret_put', { link: row.id, val: link })
        if (e2) throw new Error(e2.message)
        return json({ id: row.id })
      }
      case 'events':
        return json({ events: await events(db, uid, body.from ?? '', body.to ?? '') })
      case 'sync':
        await sync(db, uid)
        return json({ ok: true })
      case 'remove': {
        const { data: l } = await db.from('calendar_links').select('id').eq('id', body.id ?? '').eq('user_id', uid).maybeSingle()
        if (!l) return fail('Agenda introuvable.', 404)
        const { error } = await db.rpc('calendar_forget', { link: l.id })
        if (error) throw new Error(error.message)
        return json({ ok: true })
      }
      default:
        return fail('action inconnue')
    }
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Erreur', 500)
  }
})
