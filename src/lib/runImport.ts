// Création dans Kollab de ce qui a été lu dans un export (tâches, commentaires, documents).
import { generateJSON, getSchema } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import Image from '@tiptap/extension-image'
import { prosemirrorJSONToYDoc } from '@tiptap/y-tiptap'
import * as Y from 'yjs'

import { commentBody, matchMember, type ImportPlan } from './importers'
import { newId, type Backend } from './backend'
import type { Member, Task, TaskStatus } from './types'

export interface ImportChoices {
  /** Statut Kollab pour chaque colonne d'origine. */
  statusOf: Record<string, TaskStatus>
  archived: boolean
  comments: boolean
  pages: boolean
}

export interface ImportResult {
  tasks: number
  comments: number
  pages: number
  failed: number
}

const extensions = [StarterKit.configure({ undoRedo: false }), TaskList, TaskItem.configure({ nested: true }), TableKit, Image]

function toB64(u: Uint8Array) {
  let s = ''
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000))
  return btoa(s)
}

/** Contenu Yjs (base64) d'un document, à partir de son HTML. */
export function htmlToYState(html: string): string {
  const schema = getSchema(extensions)
  const doc = prosemirrorJSONToYDoc(schema, generateJSON(html || '<p></p>', extensions), 'default')
  return toB64(Y.encodeStateAsUpdate(doc))
}

/** Petits paquets en parallèle : rapide sans saturer la base. */
async function inBatches<T>(items: T[], size: number, fn: (item: T, i: number) => Promise<void>) {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map((x, j) => fn(x, i + j)))
}

export async function runImport(
  backend: Backend,
  plan: ImportPlan,
  choices: ImportChoices,
  ctx: { members: Member[]; tasks: Task[] },
  onProgress: (done: number, total: number) => void,
): Promise<ImportResult> {
  const tasks = plan.tasks.filter((t) => choices.archived || !t.archived)
  const pages = choices.pages ? plan.pages : []
  const total = tasks.length + pages.length
  const res: ImportResult = { tasks: 0, comments: 0, pages: 0, failed: 0 }
  // Les tâches importées se rangent après celles déjà là, dans l'ordre d'origine.
  const next: Record<TaskStatus, number> = { todo: 0, doing: 0, review: 0, done: 0 }
  for (const t of ctx.tasks) next[t.status] = Math.max(next[t.status], t.position + 1)
  const tool = { trello: 'Trello', notion: 'Notion', jira: 'Jira' }[plan.source]
  let done = 0
  const prepared = tasks.map((t) => {
    const status = choices.statusOf[t.column] ?? 'todo'
    const ids = t.people.map((p) => matchMember(p, ctx.members)?.id).filter((x): x is string => !!x)
    const missing = t.people.filter((p) => !matchMember(p, ctx.members))
    const description = [t.description, missing.length ? `Attribuée dans ${tool} à ${missing.join(', ')}` : ''].filter(Boolean).join('\n\n')
    const task: Task = {
      id: newId(),
      title: t.title.slice(0, 300),
      description,
      status,
      kind: t.kind,
      points: t.points,
      assigneeIds: [...new Set(ids)],
      prUrl: null,
      position: next[status]++,
      createdAt: new Date().toISOString(),
      sprintId: null,
      dueOn: t.dueOn,
    }
    return { task, comments: choices.comments ? t.comments : [] }
  })
  await inBatches(prepared, 6, async ({ task, comments }) => {
    try {
      const saved = await backend.saveTask(task)
      res.tasks++
      for (const c of comments) {
        try {
          await backend.addComment(saved.id, commentBody(c, plan.source))
          res.comments++
        } catch {
          /* un commentaire raté n'arrête pas l'import */
        }
      }
    } catch {
      res.failed++
    }
    onProgress(++done, total)
  })
  await inBatches(pages, 3, async (p) => {
    try {
      const note = await backend.createNote(p.title)
      await backend.saveNote(note.id, { ystate: htmlToYState(p.html), preview: p.text.slice(0, 2000) })
      res.pages++
    } catch {
      res.failed++
    }
    onProgress(++done, total)
  })
  return res
}
