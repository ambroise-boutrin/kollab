import { useEffect, useMemo, useState } from 'react'
import { clientProgress, clientUrl, ago, dayLabel } from '../client/progress'
import { IS_TAURI, WEB_APP } from '../lib/base'
import { openExternal } from '../lib/links'
import { useStore, useWorkspace } from '../lib/store'
import type { ClientShare } from '../lib/types'
import { Modal } from './Modal'
import { ProjectMark } from './ProjectMark'
import { useToast } from './Toast'

export const openShareClient = () => window.dispatchEvent(new Event('kollab:share-client'))

/** Écoute « Partager avec un client » et ouvre la fenêtre. À monter une fois dans la mise en page. */
export function ShareClientHost() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener('kollab:share-client', on)
    return () => window.removeEventListener('kollab:share-client', on)
  }, [])
  return open ? <ShareClientDialog onClose={() => setOpen(false)} /> : null
}

const origin = () => (IS_TAURI ? new URL(WEB_APP).origin : window.location.origin)

/** Fenêtre au centre : le lien client, ce qu'il voit, et un aperçu. */
export function ShareClientDialog({ onClose }: { onClose: () => void }) {
  const ws = useWorkspace()
  const { backend, user } = useStore()
  const admin = (ws.members.find((m) => m.id === user?.id) ?? (backend.mode === 'demo' ? ws.members[0] : undefined))?.role === 'admin'
  const toast = useToast()
  const [share, setShare] = useState<ClientShare | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [showTasks, setShowTasks] = useState(true)
  const [showRoadmap, setShowRoadmap] = useState(true)
  const [noteIds, setNoteIds] = useState<string[]>([])
  const [picking, setPicking] = useState(false)

  useEffect(() => {
    let live = true
    void backend.clientShare().then((s) => {
      if (!live) return
      setShare(s)
      if (s) {
        setShowTasks(s.showTasks)
        setShowRoadmap(s.showRoadmap)
        setNoteIds(s.noteIds)
      }
    })
    return () => {
      live = false
    }
  }, [backend])

  const notes = ws.notes
  const chosen = notes.filter((n) => noteIds.includes(n.id))
  const url = share ? clientUrl(share.token, origin()) : ''

  async function save(next: { showTasks?: boolean; showRoadmap?: boolean; noteIds?: string[] }, create = false) {
    const o = { showTasks: next.showTasks ?? showTasks, showRoadmap: next.showRoadmap ?? showRoadmap, noteIds: next.noteIds ?? noteIds }
    setShowTasks(o.showTasks)
    setShowRoadmap(o.showRoadmap)
    setNoteIds(o.noteIds)
    if (!share && !create) return
    setBusy(true)
    try {
      setShare(await backend.saveClientShare(o))
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Impossible pour le moment')
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      toast('Lien copié')
    } catch {
      toast(url)
    }
  }

  async function revoke() {
    setBusy(true)
    try {
      await backend.revokeClientShare()
      setShare(null)
      toast('Lien coupé : l’ancienne adresse ne marche plus')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Impossible pour le moment')
    } finally {
      setBusy(false)
    }
  }

  const preview = useMemo(
    () =>
      clientProgress({
        sprints: ws.sprints.map((s) => ({ id: s.id, name: s.name, goal: s.goal, startsOn: s.startsOn, endsOn: s.endsOn, status: s.status })),
        tasks: ws.tasks.map((t) => ({ id: t.id, title: t.title, status: t.status, points: t.points, sprintId: t.sprintId ?? null, doneAt: t.doneAt ?? null, dueOn: t.dueOn ?? null })),
      }),
    [ws.sprints, ws.tasks],
  )

  if (!admin)
    return (
      <Modal title="Partager avec un client" onClose={onClose}>
        <p className="muted">Seuls les admins du projet peuvent créer un lien client.</p>
      </Modal>
    )

  return (
    <Modal title="Partager avec un client" onClose={onClose} wide>
      <div className="share-client">
        <div className="sc-main">
          <p className="muted sc-lead">Il voit l’avancement, sans compte et sans rien modifier.</p>

          <div className="sc-block">
            <span className="sc-label">Lien du client</span>
            {share === undefined ? (
              <div className="sc-link sc-wait" aria-busy="true" />
            ) : share ? (
              <>
                <div className="sc-linkrow">
                  <input className="sc-link" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Lien du client" />
                  <button className="btn" onClick={copy}>Copier</button>
                </div>
                <span className="sc-state">
                  Lien actif{share.views ? ` · ouvert ${share.views} fois, la dernière ${ago(share.lastViewedAt)}` : ' · pas encore ouvert'}
                </span>
              </>
            ) : (
              <div className="sc-linkrow">
                <button className="btn" disabled={busy} onClick={() => save({}, true)}>Créer le lien</button>
              </div>
            )}
          </div>

          <div className="sc-block">
            <span className="sc-label">Ce que le client voit</span>
            <div className="sc-tiles">
              <label className="sc-tile t-sprint">
                <input type="checkbox" checked disabled /> Avancement du sprint
              </label>
              <label className="sc-tile t-tasks">
                <input type="checkbox" checked={showTasks} disabled={busy} onChange={(e) => save({ showTasks: e.target.checked })} /> Tâches (titres)
              </label>
              <label className="sc-tile t-road">
                <input type="checkbox" checked={showRoadmap} disabled={busy} onChange={(e) => save({ showRoadmap: e.target.checked })} /> Prochaines étapes
              </label>
              <button type="button" className="sc-tile t-docs" onClick={() => setPicking(!picking)} aria-expanded={picking}>
                <span className="sc-count">{chosen.length}</span> {chosen.length > 1 ? 'documents choisis' : chosen.length ? 'document choisi' : 'Choisir des documents'}
              </button>
            </div>
            {picking && (
              <div className="sc-notes">
                {notes.length === 0 && <span className="muted">Aucun document dans ce projet.</span>}
                {notes.map((n) => (
                  <label key={n.id} className={`sc-note${noteIds.includes(n.id) ? ' on' : ''}`}>
                    <input
                      type="checkbox"
                      checked={noteIds.includes(n.id)}
                      disabled={busy}
                      onChange={(e) => save({ noteIds: e.target.checked ? [...noteIds, n.id] : noteIds.filter((x) => x !== n.id) })}
                    />
                    {n.title}
                  </label>
                ))}
              </div>
            )}
            <span className="muted sc-never">Jamais partagé : chat, membres, revues GitHub, commentaires.</span>
          </div>

          {share && (
            <div className="sc-foot">
              <button className="btn soft danger-soft" disabled={busy} onClick={revoke}>Couper le lien</button>
              <button className="btn soft" onClick={() => void openExternal(url)}>Ouvrir comme le client</button>
            </div>
          )}
        </div>

        <aside className="sc-preview hide-phone" aria-label="Aperçu client">
          <span className="sc-label">Aperçu client</span>
          <div className="sc-card">
            <div className="sc-proj">
              <ProjectMark id={ws.group.id} logoUrl={ws.group.logoUrl} color={ws.group.color} size={24} radius={7} />
              <b>{ws.group.name}</b>
            </div>
            <div className="sc-hero">
              <small>{preview.sprint ? `${preview.sprint.name} · jusqu’au ${dayLabel(preview.sprint.endsOn)}` : 'Tout le projet'}</small>
              <strong>{preview.pct} %</strong>
              <i><em style={{ width: `${preview.pct}%` }} /></i>
            </div>
            <div className="sc-nums">
              <span className="n-done"><b>{preview.delivered.length}</b>livrées</span>
              <span className="n-doing"><b>{preview.ongoing.length}</b>en cours</span>
              <span className="n-todo"><b>{preview.upcoming.length}</b>à venir</span>
            </div>
            {showTasks && preview.ongoing.slice(0, 3).map((t) => <span key={t.id} className="sc-line">{t.title}</span>)}
          </div>
          <span className="muted sc-live">Mis à jour en direct, dès que l’équipe avance.</span>
        </aside>
      </div>
    </Modal>
  )
}
