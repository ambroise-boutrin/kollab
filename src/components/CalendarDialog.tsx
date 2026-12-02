import { useEffect, useState } from 'react'
import { CAL_COLORS, PROVIDER_COLOR, feedTargets, type CalendarLink } from '../lib/calendar'
import { useStore } from '../lib/store'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { PromptDialog } from './PromptDialog'
import { useToast } from './Toast'

const TILES = [
  { id: 'google', mark: 'G', name: 'Google Agenda', hint: 'Compte Google ou Google Workspace' },
  { id: 'microsoft', mark: 'O', name: 'Outlook', hint: 'Microsoft 365 ou Outlook.com' },
  { id: 'ical', mark: 'A', name: 'Apple · iCloud', hint: 'Ou tout agenda avec un lien iCal' },
] as const

function Switch({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`pl-switch${on ? ' on' : ''}`} disabled={disabled} onClick={() => onChange(!on)}>
      <i />
    </button>
  )
}

/** Fenêtre « Relier mes agendas » : Google et Outlook en petite fenêtre, Apple par lien iCal. */
export function CalendarDialog({ links, onChange, onClose }: { links: CalendarLink[]; onChange: () => void; onClose: () => void }) {
  const { backend } = useStore()
  const toast = useToast()
  const [busy, setBusy] = useState<string | null>(null)
  const [ical, setIcal] = useState(false)
  const [feed, setFeed] = useState<string | null>(null)
  const [showFeed, setShowFeed] = useState(false)

  useEffect(() => {
    if (showFeed && !feed) void backend.calendars.feedUrl().then(setFeed).catch((e: unknown) => toast(e instanceof Error ? e.message : 'Lien indisponible'))
  }, [showFeed, feed, backend, toast])

  async function connect(provider: 'google' | 'microsoft') {
    setBusy(provider)
    try {
      await backend.calendars.connect(provider)
      onChange()
      toast(provider === 'google' ? 'Google Agenda relié' : 'Outlook relié')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Connexion impossible')
    } finally {
      setBusy(null)
    }
  }

  async function patch(l: CalendarLink, p: Partial<Pick<CalendarLink, 'show' | 'push' | 'color'>>) {
    try {
      await backend.calendars.update(l.id, p)
      onChange()
      if (p.push) toast(`Échéances et sprints envoyés dans ${l.label}`)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Modification impossible')
    }
  }

  async function remove(l: CalendarLink) {
    try {
      await backend.calendars.remove(l.id)
      onChange()
      toast(`${l.label} délié`)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Impossible de délier')
    }
  }

  async function copy() {
    if (!feed) return
    try {
      await navigator.clipboard.writeText(feed)
      toast('Lien copié')
    } catch {
      toast('Copie impossible, sélectionne le lien à la main')
    }
  }

  const linked = (p: string) => links.filter((l) => l.provider === p)
  const targets = feed ? feedTargets(feed) : null

  return (
    <>
      <Modal title="Relier mes agendas" onClose={onClose} wide>
        <div className="pl-dialog">
          <p className="muted pl-sub">Tes rendez-vous dans Kollab, tes échéances dans ton agenda.</p>

          <div className="pl-tiles">
            {TILES.map((t) => {
              const done = linked(t.id).length > 0
              return (
                <div key={t.id} className={`pl-tile${done && t.id !== 'ical' ? ' linked' : ''}`} style={{ ['--c' as string]: PROVIDER_COLOR[t.id] }}>
                  <span className="pl-mark">{t.mark}</span>
                  <b>{t.name}</b>
                  <small>{done && t.id !== 'ical' ? (linked(t.id)[0].account ?? 'Relié') : t.hint}</small>
                  {t.id === 'ical' ? (
                    <button className="btn small" onClick={() => setIcal(true)}>Coller un lien</button>
                  ) : done ? (
                    <span className="pl-ok"><Icon name="check" size={15} /> Relié</span>
                  ) : (
                    <button className="btn small" disabled={busy !== null} onClick={() => void connect(t.id)}>{busy === t.id ? 'Connexion…' : 'Relier'}</button>
                  )}
                </div>
              )
            })}
          </div>

          {links.length > 0 && (
            <div className="pl-links">
              <div className="pl-links-head"><span /><span>Voir</span><span>Envoyer</span><span /></div>
              {links.map((l) => (
                <div key={l.id} className="pl-link">
                  <div className="pl-link-name">
                    <button
                      className="pl-color"
                      style={{ background: l.color }}
                      aria-label="Changer de couleur"
                      onClick={() => void patch(l, { color: CAL_COLORS[(CAL_COLORS.indexOf(l.color) + 1) % CAL_COLORS.length] })}
                    />
                    <span>
                      <b>{l.label}</b>
                      <small className={l.error ? 'pl-err' : 'muted'}>{l.error ?? l.account ?? 'Lien iCal'}</small>
                    </span>
                  </div>
                  <Switch on={l.show} label={`Voir ${l.label} dans Kollab`} onChange={(v) => void patch(l, { show: v })} />
                  {l.provider === 'ical'
                    ? <span className="pl-na" title="Un lien iCal se lit seulement">–</span>
                    : <Switch on={l.push} label={`Envoyer mes échéances dans ${l.label}`} onChange={(v) => void patch(l, { push: v })} />}
                  <button className="icon-btn" aria-label={`Délier ${l.label}`} onClick={() => void remove(l)}><Icon name="trash" size={17} /></button>
                </div>
              ))}
              <p className="muted pl-note">« Voir » : tes rendez-vous, visibles par toi seul. « Envoyer » : un agenda « Kollab » avec tes échéances et les sprints, mis à jour à chaque ouverture du Planning.</p>
            </div>
          )}

          <div className="pl-feed">
            <button className="link-btn" onClick={() => setShowFeed((v) => !v)}>
              {showFeed ? 'Masquer' : 'Recevoir mes échéances dans un autre agenda (Apple, Thunderbird…)'}
            </button>
            {showFeed && (
              <div className="pl-feed-box">
                <p className="muted">Ajoute ce lien comme abonnement dans ton agenda. Il se met à jour tout seul.</p>
                <div className="pl-feed-row">
                  <input readOnly value={feed ?? 'Préparation du lien…'} onFocus={(e) => e.currentTarget.select()} aria-label="Lien iCal Kollab" />
                  <button className="btn small soft" disabled={!feed} onClick={() => void copy()}>Copier</button>
                </div>
                {targets && (
                  <div className="pl-feed-row">
                    <a className="btn small" href={targets.apple}>Ouvrir dans Calendrier</a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Modal>
      {ical && (
        <PromptDialog
          title="Agenda par lien iCal"
          confirm="Ajouter"
          fields={[
            { name: 'url', label: 'Lien de l’agenda', type: 'url', placeholder: 'webcal://… ou https://….ics', required: true, inputMode: 'url' },
            { name: 'label', label: 'Nom', placeholder: 'iCloud · Perso', initial: 'iCloud · Perso', maxLength: 40 },
          ]}
          onSubmit={async (v) => {
            await backend.calendars.addIcal(v.url.trim(), v.label.trim())
            onChange()
            toast('Agenda ajouté')
          }}
          onClose={() => setIcal(false)}
        >
          <p className="muted pl-help">Sur iPhone ou Mac : Calendrier, infos de l’agenda, « Agenda public », puis copie le lien. Google et Outlook donnent aussi une « adresse iCal ».</p>
        </PromptDialog>
      )}
    </>
  )
}
