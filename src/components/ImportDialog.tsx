import { useMemo, useRef, useState, type DragEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal, usePhone } from './Modal'
import { useToast } from './Toast'
import { useStore, useWorkspace } from '../lib/store'
import { guessStatus, matchMember, readExport, type ImportPlan, type ImportSource } from '../lib/importers'
import type { ImportResult } from '../lib/runImport'
import { STATUSES, type TaskStatus } from '../lib/types'

/** « 1 document », « 3 documents ». */
const n = (count: number, word: string) => `${count} ${word}${count > 1 ? 's' : ''}`

const SOURCES: { id: ImportSource; label: string; mark: string; file: string; how: string; accept: string }[] = [
  { id: 'trello', label: 'Trello', mark: 'T', file: 'Fichier JSON du tableau', how: 'Dans Trello : menu du tableau › Imprimer, exporter et partager › Exporter en JSON.', accept: '.json,.zip' },
  { id: 'notion', label: 'Notion', mark: 'N', file: 'Zip Markdown et CSV', how: 'Dans Notion : ••• en haut de la page › Exporter › Markdown et CSV, avec les sous-pages.', accept: '.zip,.csv,.md' },
  { id: 'jira', label: 'Jira', mark: 'J', file: 'CSV des tickets', how: 'Dans Jira : Filtres › tous les tickets du projet › Exporter › CSV (tous les champs).', accept: '.csv' },
]

/** Fenêtre d'import (piste B) : l'outil et le fichier à gauche, le tableau Kollab tel qu'il sera créé à droite. */
export function ImportDialog({ onClose }: { onClose: () => void }) {
  const ws = useWorkspace()
  const { backend, reload } = useStore()
  const toast = useToast()
  const nav = useNavigate()
  const phone = usePhone()
  const input = useRef<HTMLInputElement>(null)
  const [source, setSource] = useState<ImportSource>('trello')
  const [plan, setPlan] = useState<ImportPlan | null>(null)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const [over, setOver] = useState(false)
  const [statusOf, setStatusOf] = useState<Record<string, TaskStatus>>({})
  const [archived, setArchived] = useState(false)
  const [comments, setComments] = useState(true)
  const [pages, setPages] = useState(true)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const src = SOURCES.find((s) => s.id === source)!

  async function read(files: File[]) {
    if (!files.length) return
    setError('')
    setReading(true)
    try {
      const p = await readExport(files, source)
      if (!p.tasks.length && !p.pages.length) throw new Error('Rien à importer dans ce fichier.')
      setPlan(p)
      setSource(p.source)
      setStatusOf(Object.fromEntries(p.columns.map((c) => [c, guessStatus(c)])))
      setArchived(false)
    } catch (e) {
      setPlan(null)
      setError(e instanceof Error ? e.message : 'Fichier illisible')
    } finally {
      setReading(false)
    }
  }

  const tasks = useMemo(() => (plan ? plan.tasks.filter((t) => archived || !t.archived) : []), [plan, archived])
  const archivedCount = plan?.tasks.filter((t) => t.archived).length ?? 0
  const commentCount = tasks.reduce((n, t) => n + t.comments.length, 0)
  const people = plan?.people ?? []
  const matched = people.filter((p) => matchMember(p, ws.members)).length
  const busy = progress !== null && !result

  async function start() {
    if (!plan) return
    setProgress({ done: 0, total: 1 })
    try {
      const { runImport } = await import('../lib/runImport')
      const r = await runImport(backend, plan, { statusOf, archived, comments, pages }, { members: ws.members, tasks: ws.tasks }, (done, total) => setProgress({ done, total }))
      await reload()
      setResult(r)
    } catch (e) {
      setProgress(null)
      toast(e instanceof Error ? e.message : 'Import interrompu')
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    void read([...e.dataTransfer.files])
  }

  if (result) {
    return (
      <Modal title="Import terminé" onClose={onClose}>
        <div className="imp-done">
          <div className="imp-stats">
            <div className="imp-stat st-todo"><b>{result.tasks}</b>{result.tasks > 1 ? 'tâches' : 'tâche'}</div>
            {result.comments > 0 && <div className="imp-stat st-doing"><b>{result.comments}</b>{result.comments > 1 ? 'commentaires' : 'commentaire'}</div>}
            {result.pages > 0 && <div className="imp-stat st-done"><b>{result.pages}</b>{result.pages > 1 ? 'documents' : 'document'}</div>}
          </div>
          {result.failed > 0 && <p className="imp-err">{result.failed} élément{result.failed > 1 ? 's' : ''} n’{result.failed > 1 ? 'ont' : 'a'} pas pu être importé{result.failed > 1 ? 's' : ''}.</p>}
          {ws.sprints.some((s) => s.status === 'active') && <p className="hint">Les tâches sont dans le backlog : glisse-les dans le sprint depuis Sprints.</p>}
        </div>
        <div className="sheet-foot">
          {result.pages > 0 && <button className="btn soft" onClick={() => { onClose(); nav('/documents') }}>Voir les documents</button>}
          <button className="btn" onClick={() => { onClose(); nav(ws.sprints.some((s) => s.status === 'active') ? '/sprints' : '/tableau') }}>Voir le tableau</button>
        </div>
      </Modal>
    )
  }

  const pct = progress ? Math.round((progress.done / Math.max(1, progress.total)) * 100) : 0

  return (
    <Modal
      title="Importer un projet"
      onClose={busy ? () => {} : onClose}
      wide
      footer={
        <>
          {!busy && <button className="btn soft" onClick={onClose}>Annuler</button>}
          <button className="btn imp-go" disabled={!plan || busy || (!tasks.length && !(pages && plan.pages.length))} onClick={() => void start()}>
            {busy ? `Import… ${pct} %` : phone ? 'Importer' : `Importer dans « ${ws.group.name} »`}
          </button>
        </>
      }
    >
      <div className="imp">
        <div className="imp-side">
          <div className="imp-srcs" role="radiogroup" aria-label="Outil d'origine">
            {SOURCES.map((s) => (
              <button key={s.id} role="radio" aria-checked={source === s.id} aria-label={s.label} className={`imp-src${source === s.id ? ' on' : ''}`} disabled={busy} onClick={() => { setSource(s.id); if (plan && plan.source !== s.id) { setPlan(null); setError('') } }}>
                <span className={`imp-mark m-${s.id}`}>{s.mark}</span>
                <span className="imp-name">{s.label}</span>
              </button>
            ))}
          </div>
          <input ref={input} type="file" hidden accept={src.accept} multiple={source === 'notion'} onChange={(e) => { void read([...(e.target.files ?? [])]); e.target.value = '' }} />
          {plan ? (
            <button className="imp-file ok" onClick={() => input.current?.click()} disabled={busy}>
              <b>{plan.fileName}</b>
              <span>{n(plan.tasks.length, plan.source === 'trello' ? 'carte' : plan.source === 'jira' ? 'ticket' : 'ligne')} lu{plan.source === 'jira' ? '' : 'e'}{plan.tasks.length > 1 ? 's' : ''}{plan.pages.length ? ` · ${n(plan.pages.length, 'page')}` : ''}</span>
              <u>Changer de fichier</u>
            </button>
          ) : (
            <button
              className={`imp-file${over ? ' over' : ''}`}
              onClick={() => input.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setOver(true) }}
              onDragLeave={() => setOver(false)}
              onDrop={onDrop}
            >
              <b>{reading ? 'Lecture…' : phone ? 'Choisir le fichier' : 'Glisse le fichier ici'}</b>
              <span>{src.file}</span>
              {!phone && <u>ou choisis-le</u>}
            </button>
          )}
          {error ? <p className="imp-err">{error}</p> : !plan && <p className="imp-how">{src.how}</p>}
        </div>

        <div className="imp-main">
          <div className={`imp-board${plan ? '' : ' empty'}`}>
            {STATUSES.map((s) => {
              const list = tasks.filter((t) => (statusOf[t.column] ?? 'todo') === s.id)
              return (
                <div key={s.id} className={`imp-col st-${s.id}`}>
                  <h4>{s.label} <span>{plan ? list.length : ''}</span></h4>
                  {plan
                    ? list.slice(0, 4).map((t, i) => {
                        const who = t.people.map((p) => matchMember(p, ws.members)).filter((m) => !!m)
                        return (
                          <div key={i} className="imp-card" style={{ animationDelay: `${i * 40}ms` }}>
                            {t.title}
                            {who.length > 0 && <span className="imp-who">{who.slice(0, 3).map((m) => <i key={m!.id} style={{ background: m!.color }}>{m!.name[0]}</i>)}</span>}
                          </div>
                        )
                      })
                    : [0, 1].map((i) => <div key={i} className="imp-card ghost" />)}
                  {list.length > 4 && <p className="imp-more">+ {list.length - 4}</p>}
                </div>
              )
            })}
          </div>

          {plan && plan.columns.length > 0 && (
            <div className="imp-map">
              <p className="imp-lbl">Colonnes de {src.label}</p>
              {plan.columns.map((c) => (
                <label key={c} className="imp-row">
                  <span className="imp-from">{c}</span>
                  <select className={`imp-to st-${statusOf[c] ?? 'todo'}`} value={statusOf[c] ?? 'todo'} disabled={busy} onChange={(e) => setStatusOf({ ...statusOf, [c]: e.target.value as TaskStatus })}>
                    {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </label>
              ))}
            </div>
          )}

          {plan && (
            <div className="imp-chips">
              <span className="imp-chip">{n(tasks.length, 'tâche')}</span>
              {commentCount > 0 && <button className={`imp-chip${comments ? '' : ' off'}`} aria-pressed={comments} onClick={() => setComments(!comments)} disabled={busy}>{n(commentCount, 'commentaire')}</button>}
              {plan.pages.length > 0 && <button className={`imp-chip${pages ? '' : ' off'}`} aria-pressed={pages} onClick={() => setPages(!pages)} disabled={busy}>{n(plan.pages.length, 'document')}</button>}
              {people.length > 0 && <span className="imp-chip" title={people.join(', ')}>{matched}/{people.length} personnes reconnues</span>}
              {archivedCount > 0 && <button className={`imp-chip${archived ? '' : ' off'}`} aria-pressed={archived} onClick={() => setArchived(!archived)} disabled={busy}>{n(archivedCount, 'archivée')}</button>}
            </div>
          )}
          {busy && <div className="imp-prog"><i style={{ width: `${pct}%` }} /></div>}
        </div>
      </div>
    </Modal>
  )
}
