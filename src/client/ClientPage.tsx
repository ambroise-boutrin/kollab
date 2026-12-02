import { Suspense, lazy, useEffect, useState } from 'react'
import { ProjectMark } from '../components/ProjectMark'
import type { ClientView } from '../lib/types'
import { rpc } from './api'
import { ago, clientProgress, dayLabel } from './progress'
import './client.css'

const ClientNote = lazy(() => import('./ClientNote'))

async function load(token: string): Promise<ClientView | null> {
  if (token === 'demo') {
    const { demoClientView } = await import('../lib/demo')
    return demoClientView()
  }
  return rpc<ClientView>('client_view', { tok: token })
}

const STATUS: Record<string, { label: string; cls: string }> = {
  doing: { label: 'en cours', cls: 'doing' },
  review: { label: 'en relecture', cls: 'review' },
}

/** Page du client : l'avancement du projet, en lecture seule. */
export default function ClientPage({ token }: { token: string }) {
  const [view, setView] = useState<ClientView | null | undefined>(undefined)
  const [failed, setFailed] = useState(false)
  const [openNote, setOpenNote] = useState<string | null>(null)

  useEffect(() => {
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex, nofollow'
    document.head.append(robots)
    let live = true
    const tick = () =>
      load(token)
        .then((v) => {
          if (!live) return
          setView(v)
          setFailed(false)
          if (v) document.title = `${v.project.name} · avancement`
        })
        .catch(() => live && setFailed(true))
    void tick()
    // Mis à jour tout seul : toutes les minutes, et au retour sur l'onglet.
    const t = window.setInterval(tick, 60_000)
    const onVis = () => document.visibilityState === 'visible' && void tick()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      live = false
      window.clearInterval(t)
      document.removeEventListener('visibilitychange', onVis)
      robots.remove()
    }
  }, [token])

  if (view === undefined && !failed) return <div className="cv" aria-busy="true" />
  if (!view)
    return (
      <div className="cv cv-empty">
        <div className="cv-gone">
          <h1>{failed ? 'Page indisponible' : 'Lien expiré'}</h1>
          <p>{failed ? 'Réessaie dans un instant.' : 'Ce lien n’est plus actif. Demande un nouveau lien à l’équipe.'}</p>
        </div>
      </div>
    )

  const p = clientProgress(view)
  const { project } = view

  return (
    <div className="cv">
      <main className="cv-wrap">
        <header className="cv-head">
          <div className="cv-id">
            <ProjectMark id={project.id} logoUrl={project.logoUrl} color={project.color} size={52} radius={15} />
            <div>
              <h1>{project.name}</h1>
              <p>Avancement du projet{view.updatedAt ? ` · mis à jour ${ago(view.updatedAt)}` : ''}</p>
            </div>
          </div>
          <span className="cv-ro">Lecture seule</span>
        </header>

        <section className="cv-top">
          <div className="cv-hero">
            <small>{p.sprint ? `${p.sprint.name} · du ${dayLabel(p.sprint.startsOn)} au ${dayLabel(p.sprint.endsOn)}` : 'Tout le projet'}</small>
            {p.sprint?.goal && <span className="cv-goal">Objectif : {p.sprint.goal}</span>}
            <strong>{p.pct} %</strong>
            <i><em style={{ width: `${p.pct}%` }} /></i>
            {p.daysLeft !== null && <small>{p.daysLeft === 0 ? 'Dernier jour' : `Encore ${p.daysLeft} jour${p.daysLeft > 1 ? 's' : ''}`}</small>}
          </div>
          {view.showTasks && (
            <div className="cv-nums">
              <div className="n-done"><span>Livrées</span><b>{p.delivered.length}</b></div>
              <div className="n-doing"><span>En cours</span><b>{p.ongoing.length}</b></div>
              <div className="n-todo"><span>À venir</span><b>{p.upcoming.length}</b></div>
            </div>
          )}
        </section>

        {view.showTasks && (
          <section className="cv-lists">
            <div className="cv-card">
              <h2>Livré récemment</h2>
              {p.delivered.length === 0 && <p className="cv-none">Rien de livré pour l’instant.</p>}
              {p.delivered.slice(0, 6).map((t) => (
                <div key={t.id} className="cv-row"><span>{t.title}</span><em className="cv-when">{ago(t.doneAt)}</em></div>
              ))}
            </div>
            <div className="cv-card">
              <h2>En cours</h2>
              {p.ongoing.length === 0 && <p className="cv-none">Rien en cours pour l’instant.</p>}
              {p.ongoing.slice(0, 6).map((t) => (
                <div key={t.id} className="cv-row"><span>{t.title}</span><em className={`cv-pill ${STATUS[t.status]?.cls}`}>{STATUS[t.status]?.label}</em></div>
              ))}
            </div>
          </section>
        )}

        {view.showRoadmap && p.next.length > 0 && (
          <section className="cv-card">
            <h2>Prochaines étapes</h2>
            <div className="cv-steps">
              {p.next.slice(0, 3).map((s, i) => (
                <div key={s.id} className={`cv-step${i === 0 ? ' first' : ''}`}>
                  <small>{dayLabel(s.endsOn)}</small>
                  <b>{s.goal || s.name}</b>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="cv-foot">
          {view.notes.length > 0 && <b>Documents</b>}
          {view.notes.map((n) => (
            <button key={n.id} className="cv-doc" onClick={() => setOpenNote(n.id)}>{n.title}</button>
          ))}
          <span className="cv-made">Fait avec <a href="/" target="_blank" rel="noopener">Kollab</a></span>
        </footer>
      </main>
      {openNote && (
        <Suspense fallback={null}>
          <ClientNote token={token} id={openNote} onClose={() => setOpenNote(null)} />
        </Suspense>
      )}
    </div>
  )
}
