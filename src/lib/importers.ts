// Lecture des exports Trello (JSON), Notion (zip Markdown et CSV) et Jira (CSV).
// Tout se passe dans le navigateur : le fichier n'est envoyé nulle part.
import type { Member, TaskKind, TaskStatus } from './types'

export type ImportSource = 'trello' | 'notion' | 'jira'

export interface ImportedComment {
  author: string
  body: string
  /** Date ISO, si connue. */
  at: string | null
}

export interface ImportedTask {
  title: string
  description: string
  /** Colonne d'origine (liste Trello, statut Notion ou Jira). */
  column: string
  kind: TaskKind
  points: number | null
  dueOn: string | null
  /** Noms des personnes attribuées dans l'outil d'origine. */
  people: string[]
  comments: ImportedComment[]
  archived: boolean
}

export interface ImportedPage {
  title: string
  /** Contenu en HTML simple (titres, listes, cases à cocher, tableaux). */
  html: string
  text: string
}

export interface ImportPlan {
  source: ImportSource
  /** Nom du tableau ou de l'espace d'origine. */
  name: string
  fileName: string
  /** Colonnes dans l'ordre d'origine. */
  columns: string[]
  tasks: ImportedTask[]
  pages: ImportedPage[]
  people: string[]
}

// ---------------------------------------------------------------- outils

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** Statut Kollab le plus proche du nom d'une colonne. */
export function guessStatus(column: string): TaskStatus {
  const c = norm(column)
  if (/(pas commence|non commence|not started|a faire|to ?do|backlog|idee|ouvert|open|nouveau|new)/.test(c)) return 'todo'
  if (/(done|termine|fini|finished|complete|closed|ferme|resolu|resolved|livre|shipped|archiv|valide\b)/.test(c)) return 'done'
  if (/(review|revue|relecture|a valider|valider|validation|test|qa|recette|verif)/.test(c)) return 'review'
  if (/(progress|en cours|cours|doing|wip|dev|working|started|commence|bloque|blocked)/.test(c)) return 'doing'
  return 'todo'
}

function guessKind(...hints: string[]): TaskKind {
  const h = norm(hints.join(' '))
  if (/(bug|anomalie|defect|incident|correctif|\bfix\b)/.test(h)) return 'bug'
  if (/(spike|research|recherche|etude|analyse|poc|exploration)/.test(h)) return 'research'
  return 'feature'
}

function toDay(v: string | null | undefined): string | null {
  if (!v) return null
  const s = v.trim()
  if (!s) return null
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  // 25/11/2026 ou 25.11.26
  m = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{2,4})/)
  if (m) {
    const y = m[3].length === 2 ? `20${m[3]}` : m[3]
    return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  }
  // Jira : 25/Nov/26 3:04 PM ; Notion : November 25, 2026
  const d = new Date(s.replace(/^(\d{1,2})\/(\w{3})\/(\d{2})\b/, '$2 $1 20$3').replace(/\s*→.*$/, ''))
  if (!isNaN(d.getTime())) return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return null
}

function toPoints(v: string | number | null | undefined): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = Number(String(v).replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : null
}

const uniq = (a: string[]) => [...new Set(a.map((x) => x.trim()).filter(Boolean))]

/** Lecture CSV (guillemets, retours à la ligne dans les cellules, séparateur , ou ;). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, '')
  const firstLine = src.slice(0, src.indexOf('\n') === -1 ? undefined : src.indexOf('\n'))
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ','
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let q = false
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (q) {
      if (c === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++ } else q = false
      } else cell += c
    } else if (c === '"') q = true
    else if (c === sep) { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      row.push(cell); cell = ''
      if (row.some((x) => x !== '')) rows.push(row)
      row = []
    } else cell += c
  }
  row.push(cell)
  if (row.some((x) => x !== '')) rows.push(row)
  return rows
}

/** Colonne d'en-tête qui correspond à l'un des noms (insensible à la casse et aux accents). */
function col(head: string[], ...names: string[]): number {
  const h = head.map(norm)
  for (const n of names) {
    const i = h.indexOf(norm(n))
    if (i >= 0) return i
  }
  for (const n of names) {
    const i = h.findIndex((x) => x.includes(norm(n)))
    if (i >= 0) return i
  }
  return -1
}

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

function inlineMd(t: string): string {
  return esc(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<s>$1</s>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
}

/** Markdown (Notion, Trello) vers le HTML compris par l'éditeur de documents. */
export function mdToHtml(md: string): string {
  const lines = md.replace(/\r/g, '').split('\n')
  const out: string[] = []
  let list: 'ul' | 'ol' | 'task' | null = null
  const close = () => {
    if (list) out.push(list === 'ol' ? '</ol>' : '</ul>')
    list = null
  }
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    if (/^```/.test(l)) {
      close()
      const code: string[] = []
      while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i])
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`)
      continue
    }
    if (/^\s*\|.*\|\s*$/.test(l)) {
      close()
      const rows: string[][] = []
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        if (!/^\s*\|[\s:|-]+\|\s*$/.test(lines[i])) rows.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim()))
        i++
      }
      i--
      out.push(`<table>${rows.map((r, ri) => `<tr>${r.map((c) => (ri === 0 ? `<th><p>${inlineMd(c)}</p></th>` : `<td><p>${inlineMd(c)}</p></td>`)).join('')}</tr>`).join('')}</table>`)
      continue
    }
    let m = l.match(/^(#{1,3})\s+(.*)/)
    if (m) { close(); out.push(`<h${m[1].length}>${inlineMd(m[2])}</h${m[1].length}>`); continue }
    m = l.match(/^\s*[-*]\s+\[( |x|X)\]\s+(.*)/)
    if (m) {
      if (list !== 'task') { close(); out.push('<ul data-type="taskList">'); list = 'task' }
      out.push(`<li data-type="taskItem" data-checked="${m[1] !== ' '}"><p>${inlineMd(m[2])}</p></li>`)
      continue
    }
    m = l.match(/^\s*[-*+]\s+(.*)/)
    if (m) {
      if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul' }
      out.push(`<li><p>${inlineMd(m[1])}</p></li>`)
      continue
    }
    m = l.match(/^\s*\d+[.)]\s+(.*)/)
    if (m) {
      if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol' }
      out.push(`<li><p>${inlineMd(m[1])}</p></li>`)
      continue
    }
    close()
    m = l.match(/^>\s?(.*)/)
    if (m) { out.push(`<blockquote><p>${inlineMd(m[1])}</p></blockquote>`); continue }
    if (/^\s*(---|\*\*\*)\s*$/.test(l)) { out.push('<hr>'); continue }
    if (l.trim()) out.push(`<p>${inlineMd(l)}</p>`)
  }
  close()
  return out.join('')
}

/** Texte brut d'un Markdown (aperçu des documents). */
const mdText = (md: string) => md.replace(/[#>*`|_~]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\n{3,}/g, '\n\n').trim()

// ---------------------------------------------------------------- Trello

interface TrelloBoard {
  name?: string
  lists?: { id: string; name: string; closed?: boolean; pos?: number }[]
  cards?: { id: string; name: string; desc?: string; idList: string; closed?: boolean; due?: string | null; idMembers?: string[]; labels?: { name?: string; color?: string }[]; pos?: number }[]
  members?: { id: string; fullName?: string; username?: string }[]
  checklists?: { idCard: string; name?: string; checkItems?: { name: string; state: string; pos?: number }[] }[]
  actions?: { type: string; date?: string; data?: { text?: string; card?: { id: string } }; memberCreator?: { fullName?: string; username?: string } }[]
}

function fromTrello(b: TrelloBoard, fileName: string): ImportPlan {
  const lists = [...(b.lists ?? [])].sort((x, y) => (x.pos ?? 0) - (y.pos ?? 0))
  const listById = new Map(lists.map((l) => [l.id, l]))
  const who = new Map((b.members ?? []).map((m) => [m.id, m.fullName || m.username || '']))
  const comments = new Map<string, ImportedComment[]>()
  for (const a of b.actions ?? []) {
    if (a.type !== 'commentCard' || !a.data?.card?.id || !a.data.text) continue
    const arr = comments.get(a.data.card.id) ?? []
    arr.push({ author: a.memberCreator?.fullName || a.memberCreator?.username || 'Quelqu’un', body: a.data.text, at: a.date ?? null })
    comments.set(a.data.card.id, arr)
  }
  const checklists = new Map<string, string[]>()
  for (const c of b.checklists ?? []) {
    const lines = [`**${c.name || 'Checklist'}**`, ...[...(c.checkItems ?? [])].sort((x, y) => (x.pos ?? 0) - (y.pos ?? 0)).map((i) => `- [${i.state === 'complete' ? 'x' : ' '}] ${i.name}`)]
    checklists.set(c.idCard, [...(checklists.get(c.idCard) ?? []), lines.join('\n')])
  }
  const cards = [...(b.cards ?? [])].sort((x, y) => (x.pos ?? 0) - (y.pos ?? 0))
  const tasks: ImportedTask[] = cards.map((c) => {
    const list = listById.get(c.idList)
    const labels = uniq((c.labels ?? []).map((l) => l.name ?? ''))
    const desc = [c.desc?.trim() ?? '', ...(checklists.get(c.id) ?? []), labels.length ? `Étiquettes : ${labels.join(', ')}` : ''].filter(Boolean).join('\n\n')
    return {
      title: c.name.trim() || 'Sans titre',
      description: desc,
      column: list?.name ?? 'Sans colonne',
      kind: guessKind(labels.join(' '), c.name),
      points: null,
      dueOn: toDay(c.due),
      people: uniq((c.idMembers ?? []).map((id) => who.get(id) ?? '')),
      comments: (comments.get(c.id) ?? []).reverse(),
      archived: !!c.closed || !!list?.closed,
    }
  })
  const columns = uniq(lists.map((l) => l.name)).filter((n) => tasks.some((t) => t.column === n))
  return { source: 'trello', name: b.name?.trim() || 'Tableau Trello', fileName, columns, tasks, pages: [], people: uniq(tasks.flatMap((t) => t.people)) }
}

// ---------------------------------------------------------------- Jira

function fromJira(rows: string[][], fileName: string): ImportPlan {
  const [head, ...body] = rows
  const iTitle = col(head, 'Summary', 'Résumé', 'Titre')
  const iStatus = col(head, 'Status', 'Statut', 'État')
  const iType = col(head, 'Issue Type', 'Type de ticket', 'Type')
  const iDesc = col(head, 'Description')
  const iAssignee = col(head, 'Assignee', 'Responsable', 'Assigné')
  const iDue = col(head, 'Due Date', 'Due date', 'Date d’échéance', "Date d'échéance", 'Échéance')
  const iPoints = col(head, 'Custom field (Story Points)', 'Story Points', 'Story point estimate', 'Points')
  const iKey = col(head, 'Issue key', 'Clé de ticket', 'Clé')
  const iProject = col(head, 'Project name', 'Nom du projet')
  const iLabels = head.map((h, i) => (/^(labels|étiquettes)$/i.test(h.trim()) ? i : -1)).filter((i) => i >= 0)
  const iComments = head.map((h, i) => (/^(comment|commentaire)s?$/i.test(h.trim()) ? i : -1)).filter((i) => i >= 0)
  if (iTitle < 0) throw new Error('Ce CSV n’a pas de colonne « Summary » : exporte les tickets depuis Jira (Exporter › CSV).')
  const tasks: ImportedTask[] = body.map((r) => {
    const labels = uniq(iLabels.map((i) => r[i] ?? ''))
    const key = iKey >= 0 ? r[iKey]?.trim() : ''
    return {
      title: (r[iTitle] ?? '').trim() || 'Sans titre',
      description: [jiraText(iDesc >= 0 ? r[iDesc] ?? '' : ''), labels.length ? `Étiquettes : ${labels.join(', ')}` : '', key ? `Ticket Jira ${key}` : ''].filter(Boolean).join('\n\n'),
      column: (iStatus >= 0 ? r[iStatus]?.trim() : '') || 'À faire',
      kind: guessKind(iType >= 0 ? r[iType] ?? '' : '', labels.join(' ')),
      points: toPoints(iPoints >= 0 ? r[iPoints] : null),
      dueOn: toDay(iDue >= 0 ? r[iDue] : null),
      people: uniq([iAssignee >= 0 ? r[iAssignee] ?? '' : '']),
      comments: iComments
        .map((i) => r[i] ?? '')
        .filter((c) => c.trim())
        .map((c) => {
          // « 25/Nov/26 3:04 PM;id-auteur;texte »
          const m = c.match(/^([^;]+);([^;]*);([\s\S]*)$/)
          return m ? { at: toDay(m[1]), author: 'Jira', body: jiraText(m[3]) } : { at: null, author: 'Jira', body: jiraText(c) }
        }),
      archived: false,
    }
  })
  const columns = uniq(tasks.map((t) => t.column))
  const name = (iProject >= 0 ? body.find((r) => r[iProject])?.[iProject] : '') || fileName.replace(/\.csv$/i, '')
  return { source: 'jira', name, fileName, columns, tasks, pages: [], people: uniq(tasks.flatMap((t) => t.people)) }
}

/** Mise en forme Jira (wiki) vers Markdown simple. */
function jiraText(t: string): string {
  return t
    .replace(/\r/g, '')
    .replace(/^h(\d)\.\s*/gm, (_, n) => '#'.repeat(Math.min(3, Number(n))) + ' ')
    .replace(/^\*\s+/gm, '- ')
    .replace(/^#\s+(?=\S)/gm, '1. ')
    .replace(/\{code(:[^}]*)?\}([\s\S]*?)\{code\}/g, '```\n$2\n```')
    .replace(/\[([^|\]]+)\|([^\]]+)\]/g, '[$1]($2)')
    .replace(/\[~[^\]]+\]/g, '@')
    .trim()
}

// ---------------------------------------------------------------- Notion

interface Entry { path: string; text: string }

/** Nom Notion sans l'identifiant final : « Tâches 1a2b…c3d4 » → « Tâches ». */
const notionName = (p: string) => p.split('/').pop()!.replace(/\.(md|csv)$/i, '').replace(/(_all)$/i, '').replace(/\s+[0-9a-f]{32}$/i, '').trim()
const notionKey = (p: string) => p.replace(/\.(md|csv)$/i, '').replace(/_all$/i, '')

function fromNotion(entries: Entry[], fileName: string): ImportPlan {
  const csvs = entries.filter((e) => /\.csv$/i.test(e.path))
  // Notion exporte parfois chaque base deux fois (vue et _all) : on garde la version _all.
  const byKey = new Map<string, Entry>()
  for (const c of csvs) {
    const k = notionKey(c.path)
    if (!byKey.has(k) || /_all\.csv$/i.test(c.path)) byKey.set(k, c)
  }
  const mds = entries.filter((e) => /\.md$/i.test(e.path))
  const used = new Set<string>()
  const tasks: ImportedTask[] = []
  let name = ''
  for (const [k, c] of byKey) {
    const rows = parseCsv(c.text)
    if (rows.length < 2) continue
    const head = rows[0]
    const iTitle = Math.max(0, col(head, 'Name', 'Nom', 'Title', 'Titre', 'Tâche', 'Task'))
    const iStatus = col(head, 'Status', 'Statut', 'État', 'Etat', 'Stage', 'Étape')
    const iPeople = col(head, 'Assignee', 'Assignees', 'Assigné', 'Assigné à', 'Responsable', 'Person', 'Personne', 'Owner', 'Propriétaire')
    const iDue = col(head, 'Due', 'Due date', 'Échéance', 'Date', 'Deadline')
    const iPoints = col(head, 'Points', 'Story points', 'Estimate', 'Estimation')
    const iType = col(head, 'Type', 'Tags', 'Étiquettes', 'Labels', 'Catégorie')
    const iDone = col(head, 'Done', 'Fait', 'Terminé', 'Complete')
    const dir = k.split('/').slice(0, -1).join('/')
    const base = k.split('/').pop()!
    if (!name) name = notionName(c.path)
    for (const r of rows.slice(1)) {
      const title = (r[iTitle] ?? '').trim()
      if (!title) continue
      // La page de la ligne : « <base>/<titre> <id>.md »
      const page = mds.find((m) => !used.has(m.path) && m.path.startsWith(`${dir ? dir + '/' : ''}${base}/`) && notionName(m.path) === title)
      if (page) used.add(page.path)
      const extra = head
        .map((h, i) => [h, r[i] ?? ''] as const)
        .filter(([, v], i) => v.trim() && ![iTitle, iStatus, iPeople, iDue, iPoints, iDone].includes(i))
        .map(([h, v]) => `${h} : ${v}`)
      const doneBox = iDone >= 0 && /^(yes|oui|true|1|x)$/i.test((r[iDone] ?? '').trim())
      tasks.push({
        title,
        description: [notionBody(page?.text ?? '', title), extra.join('\n')].filter(Boolean).join('\n\n'),
        column: doneBox ? 'Terminé' : (iStatus >= 0 ? r[iStatus]?.trim() : '') || 'À faire',
        kind: guessKind(iType >= 0 ? r[iType] ?? '' : ''),
        points: toPoints(iPoints >= 0 ? r[iPoints] : null),
        dueOn: toDay(iDue >= 0 ? r[iDue] : null),
        people: iPeople >= 0 ? uniq((r[iPeople] ?? '').split(/,\s*/).map((p) => p.replace(/\s*\(.*\)$/, ''))) : [],
        comments: [],
        archived: false,
      })
    }
    // Les pages de la base qui n'ont pas trouvé leur ligne restent dans la base.
    for (const m of mds) if (m.path.startsWith(`${dir ? dir + '/' : ''}${base}/`)) used.add(m.path)
  }
  const pages: ImportedPage[] = mds
    .filter((m) => !used.has(m.path))
    .map((m) => {
      const title = notionName(m.path) || 'Sans titre'
      const body = notionBody(m.text, title)
      return { title, html: mdToHtml(body), text: mdText(body) }
    })
    .filter((p) => p.text || p.html)
  if (!name) name = pages[0]?.title || fileName.replace(/\.(zip|csv|md)$/i, '')
  return { source: 'notion', name, fileName, columns: uniq(tasks.map((t) => t.column)), tasks, pages, people: uniq(tasks.flatMap((t) => t.people)) }
}

/** Corps d'une page Notion : sans le titre répété ni le bloc de propriétés du début. */
function notionBody(md: string, title: string): string {
  const lines = md.replace(/\r/g, '').split('\n')
  let i = 0
  if (lines[0]?.replace(/^#\s+/, '').trim() === title) i = 1
  while (i < lines.length && !lines[i].trim()) i++
  // Propriétés : lignes « Nom: valeur » juste sous le titre.
  while (i < lines.length && /^[^\s:#][^:]{0,40}:\s/.test(lines[i])) i++
  return lines.slice(i).join('\n').trim()
}

// ---------------------------------------------------------------- entrée

async function unzip(file: Blob): Promise<Entry[]> {
  const { unzipSync, strFromU8 } = await import('fflate')
  const out: Entry[] = []
  const walk = (data: Uint8Array, prefix: string, depth: number) => {
    const files = unzipSync(data)
    for (const [path, bytes] of Object.entries(files)) {
      if (path.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(path)) continue
      if (/\.zip$/i.test(path) && depth < 2) walk(bytes, prefix + path.replace(/\.zip$/i, '') + '/', depth + 1)
      else if (/\.(md|csv|json)$/i.test(path)) out.push({ path: prefix + path, text: strFromU8(bytes) })
    }
  }
  walk(new Uint8Array(await file.arrayBuffer()), '', 0)
  return out
}

/** Lit un ou plusieurs fichiers d'export. `source` : outil choisi (sinon deviné). */
export async function readExport(files: File[], source?: ImportSource): Promise<ImportPlan> {
  if (!files.length) throw new Error('Aucun fichier')
  const f = files[0]
  const name = f.name
  if (/\.zip$/i.test(name)) {
    const entries = await unzip(f)
    const json = entries.find((e) => /\.json$/i.test(e.path))
    if (json && source !== 'notion' && !entries.some((e) => /\.(md|csv)$/i.test(e.path))) return readText(json.text, json.path, source)
    if (!entries.length) throw new Error('Ce zip ne contient ni Markdown ni CSV.')
    return fromNotion(entries, name)
  }
  if (files.length > 1 || /\.md$/i.test(name)) {
    return fromNotion(await Promise.all(files.map(async (x) => ({ path: x.name, text: await x.text() }))), name)
  }
  return readText(await f.text(), name, source)
}

function readText(text: string, name: string, source?: ImportSource): ImportPlan {
  const t = text.trim()
  if (t.startsWith('{')) {
    let data: unknown
    try {
      data = JSON.parse(t)
    } catch {
      throw new Error('Fichier JSON illisible.')
    }
    const b = data as TrelloBoard
    if (!Array.isArray(b.cards) || !Array.isArray(b.lists)) throw new Error('Ce JSON ne vient pas de Trello : exporte le tableau depuis Menu › Imprimer et exporter › JSON.')
    return fromTrello(b, name)
  }
  if (/\.md$/i.test(name)) return fromNotion([{ path: name, text }], name)
  const rows = parseCsv(text)
  if (rows.length < 2) throw new Error('Fichier vide ou illisible.')
  const head = rows[0]
  const isJira = col(head, 'Issue key', 'Issue Type', 'Summary', 'Clé de ticket') >= 0
  if (source === 'jira' || (source !== 'notion' && isJira)) return fromJira(rows, name)
  return fromNotion([{ path: name, text }], name)
}

// ---------------------------------------------------------------- personnes

/** Membre de l'équipe qui correspond au nom venu de l'outil (nom complet, prénom ou identifiant). */
export function matchMember(name: string, members: Member[]): Member | null {
  const n = norm(name)
  if (!n) return null
  const first = n.split(/[\s._-]+/)[0]
  return (
    members.find((m) => norm(m.name) === n) ??
    members.find((m) => norm(m.name).replace(/\s+/g, '') === n.replace(/[\s._-]+/g, '')) ??
    members.find((m) => norm(m.name).split(/\s+/)[0] === first && first.length > 2) ??
    null
  )
}

/** Texte d'un commentaire importé : auteur et date d'origine en tête. */
export function commentBody(c: ImportedComment, source: ImportSource): string {
  const tool = { trello: 'Trello', notion: 'Notion', jira: 'Jira' }[source]
  const when = c.at ? new Date(c.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
  const who = c.author && c.author !== tool ? c.author : ''
  return `${[who, when ? `${when}` : '', `via ${tool}`].filter(Boolean).join(' · ')}\n${c.body}`
}
