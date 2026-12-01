import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Icon } from '../components/Icon'
import { Modal } from '../components/Modal'
import { PromptDialog } from '../components/PromptDialog'
import { useToast } from '../components/Toast'
import { ACTION_LABEL, PLAN_LABEL, type AdminAction, type AdminGroup, type AdminLogItem, type AdminOverview, type AdminUser, type PlanId } from '../lib/admin'
import { useStore } from '../lib/store'
import type { Member } from '../lib/types'

/** Vrai quand le compte connecté est admin de Kollab (le serveur vérifie de toute façon chaque appel). */
let cached: boolean | null = null
export function usePlatformAdmin(): boolean | null {
  const { backend, user } = useStore()
  const [ok, setOk] = useState<boolean | null>(cached)
  useEffect(() => {
    let live = true
    void backend.admin.isAdmin().then((v) => { cached = v; if (live) setOk(v) }).catch(() => live && setOk(false))
    return () => { live = false }
  }, [backend, user?.id])
  return ok
}

type Tab = 'comptes' | 'projets' | 'abonnements' | 'journal'
const TABS: { id: Tab; label: string }[] = [
  { id: 'comptes', label: 'Comptes' },
  { id: 'projets', label: 'Projets' },
  { id: 'abonnements', label: 'Abonnements' },
  { id: 'journal', label: 'Journal' },
]

const asMember = (u: { id: string; name: string; color: string; avatarUrl?: string | null }) =>
  ({ id: u.id, name: u.name, color: u.color, avatarUrl: u.avatarUrl ?? null, role: 'member', status: 'available' }) as unknown as Member

const fmtDay = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—')
function since(iso: string | null): string {
  if (!iso) return 'jamais'
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 60) return m <= 1 ? 'à l’instant' : `il y a ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `il y a ${h} h`
  const d = Math.round(h / 24)
  return d < 30 ? `il y a ${d} j` : fmtDay(iso)
}
const plusDays = (d: number) => new Date(Date.now() + d * 86400e3).toISOString()

function PlanTag({ plan, late = false }: { plan: PlanId; late?: boolean }) {
  return <span className={`adm-plan ${late ? 'late' : plan}`}>{late ? 'Impayé' : PLAN_LABEL[plan]}</span>
}
const userPlan = (u: AdminUser): PlanId | null => (u.bestPlan === 3 ? 'founder' : u.bestPlan === 2 ? 'team' : u.bestPlan === 1 ? 'free' : null)
const SOURCE: Record<AdminGroup['source'], string> = { admin: 'Choisie par toi', stripe: 'Payée', offert: 'Offerte', free: 'Gratuit' }

export function Admin() {
  const { backend } = useStore()
  const allowed = usePlatformAdmin()
  const toast = useToast()
  const [tab, setTab] = useState<Tab>('comptes')
  const [q, setQ] = useState('')
  const [stats, setStats] = useState<AdminOverview | null>(null)
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [groups, setGroups] = useState<AdminGroup[] | null>(null)
  const [journal, setJournal] = useState<AdminLogItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [openUser, setOpenUser] = useState<string | null>(null)
  const [openGroup, setOpenGroup] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [s, u, g, j] = await Promise.all([backend.admin.overview(), backend.admin.users(q), backend.admin.groups(q), backend.admin.journal()])
      setStats(s); setUsers(u); setGroups(g); setJournal(j); setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'L’espace admin ne répond pas.')
    }
  }, [backend, q])

  useEffect(() => {
    if (!allowed) return
    const t = setTimeout(() => void load(), q ? 250 : 0)
    return () => clearTimeout(t)
  }, [allowed, load, q])

  const run = useCallback(async (a: AdminAction) => {
    try {
      toast(await backend.admin.run(a))
      void load()
      return true
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Action impossible')
      return false
    }
  }, [backend, load, toast])

  const paid = useMemo(() => (groups ?? []).filter((g) => g.source !== 'free' || g.billing), [groups])

  if (allowed === null) return null
  if (!allowed) return <Navigate to="/" replace />

  return (
    <div className="page adm">
      <div className="page-head">
        <h1>Admin</h1>
        <span className="adm-only"><Icon name="shield" size={14} /> Visible par toi seul</span>
      </div>

      <div className="adm-stats">
        <div className="adm-stat s1"><b>{stats?.users ?? '…'}</b><span>comptes</span></div>
        <div className="adm-stat s2"><b>{stats?.paidGroups ?? '…'}</b><span>projets payants</span></div>
        <div className="adm-stat s3"><b>{stats ? `${stats.founderUsed} / 20` : '…'}</b><span>places Fondateur</span></div>
        <div className="adm-stat s4"><b>{stats ? `+${stats.newUsers}` : '…'}</b><span>inscrits en 7 jours</span></div>
      </div>

      <div className="adm-bar">
        <div className="tabs-seg compact" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
              {t.id === 'abonnements' && !!stats?.lateGroups && <span className="adm-count">{stats.lateGroups}</span>}
            </button>
          ))}
        </div>
        {tab !== 'journal' && (
          <label className="adm-search">
            <Icon name="search" size={16} />
            <input id="adm-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tab === 'comptes' ? 'Nom ou email' : 'Projet ou email'} aria-label="Chercher" />
          </label>
        )}
      </div>

      {error && <div className="adm-error">{error}</div>}

      {tab === 'comptes' && (
        <List empty="Aucun compte trouvé" loading={!users} items={users ?? []} render={(u) => (
          <button key={u.id} className="adm-row" onClick={() => setOpenUser(u.id)}>
            <span className="adm-who">
              <Avatar member={asMember(u)} size={34} />
              <span><b>{u.name}</b><small>{u.email}</small></span>
            </span>
            <span className="adm-col hide-phone">{u.groups} projet{u.groups > 1 ? 's' : ''}</span>
            <span className="adm-col">
              {u.bannedUntil ? <span className="adm-plan late">Suspendu</span> : !u.confirmed ? <span className="adm-plan free">Pas activé</span> : userPlan(u) ? <PlanTag plan={userPlan(u)!} /> : <span className="muted adm-small">Sans projet</span>}
            </span>
            <span className="adm-col muted adm-small hide-phone">{since(u.lastSignIn)}</span>
          </button>
        )} />
      )}

      {(tab === 'projets' || tab === 'abonnements') && (
        <List empty={tab === 'projets' ? 'Aucun projet trouvé' : 'Aucun abonnement pour l’instant'} loading={!groups} items={tab === 'projets' ? groups ?? [] : paid} render={(g) => (
          <button key={g.id} className={`adm-row${g.deletedAt ? ' gone' : ''}`} onClick={() => setOpenGroup(g.id)}>
            <span className="adm-who">
              <span className="adm-mark" style={{ background: g.color ?? 'var(--accent)' }}>{g.name.slice(0, 1).toUpperCase()}</span>
              <span><b>{g.name}</b><small>{g.deletedAt ? 'Supprimé' : g.owner?.email ?? 'Sans créateur'}</small></span>
            </span>
            <span className="adm-col hide-phone">{g.members} membre{g.members > 1 ? 's' : ''}</span>
            <span className="adm-col"><PlanTag plan={g.plan} late={g.billing?.status === 'past_due'} /></span>
            <span className="adm-col muted adm-small hide-phone">{tab === 'abonnements' && g.billing?.periodEnd ? `jusqu’au ${fmtDay(g.billing.periodEnd)}` : SOURCE[g.source]}</span>
          </button>
        )} />
      )}

      {tab === 'journal' && (
        <List empty="Rien pour l’instant. Chaque action faite ici sera notée." loading={!journal} items={journal ?? []} render={(l) => (
          <div key={l.id} className="adm-row static">
            <span className="adm-who"><span className="adm-mark log"><Icon name="shield" size={16} /></span>
              <span><b>{l.by ?? 'Un admin'}</b> {ACTION_LABEL[l.action] ?? l.action} <b>{l.label}</b>
                {typeof l.details.plan !== 'undefined' && <> · {l.details.plan ? PLAN_LABEL[l.details.plan as PlanId] : 'offre automatique'}</>}
              </span>
            </span>
            <span className="adm-col muted adm-small">{since(l.at)}</span>
          </div>
        )} />
      )}

      {openUser && <UserCard id={openUser} run={run} onOpenGroup={(id) => { setOpenUser(null); setOpenGroup(id) }} onClose={() => setOpenUser(null)} />}
      {openGroup && groups && <GroupCard group={groups.find((g) => g.id === openGroup)!} run={run} onClose={() => setOpenGroup(null)} />}
    </div>
  )
}

function List<T>({ items, render, empty, loading }: { items: T[]; render: (t: T) => React.ReactNode; empty: string; loading: boolean }) {
  if (loading) return <div className="adm-list"><div className="adm-empty">Chargement…</div></div>
  return <div className="adm-list appear">{items.length ? items.map(render) : <div className="adm-empty">{empty}</div>}</div>
}

type Run = (a: AdminAction) => Promise<boolean>

/** Fiche d'un compte, au centre : faits, offre offerte, actions. */
function UserCard({ id, run, onClose, onOpenGroup }: { id: string; run: Run; onClose: () => void; onOpenGroup: (id: string) => void }) {
  const { backend, user: me } = useStore()
  const [u, setU] = useState<AdminUser | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [ask, setAsk] = useState<null | 'email' | 'delete'>(null)
  const reload = useCallback(() => void backend.admin.user(id).then(setU).catch(() => setU(null)), [backend, id])
  useEffect(reload, [reload])

  async function act(key: string, a: AdminAction) {
    setBusy(key)
    if (await run(a)) reload()
    setBusy(null)
  }
  if (!u) return <Modal title="Compte" onClose={onClose}><div className="adm-empty">Chargement…</div></Modal>
  const self = u.id === me?.id
  const offered = u.offered?.plan ?? null

  return (
    <>
      <Modal title="Compte" onClose={onClose}>
        <div className="adm-head">
          <Avatar member={asMember(u)} size={52} />
          <span><b>{u.name}</b><small>{u.email}</small></span>
          {u.bannedUntil && <span className="adm-plan late">Suspendu</span>}
        </div>
        <div className="adm-facts">
          <div>Inscrit<b>{fmtDay(u.createdAt)}</b></div>
          <div>Vu<b>{since(u.lastSignIn)}</b></div>
          <div>Connexion<b>{u.providers.map((p) => ({ email: 'Email', github: 'GitHub', google: 'Google', discord: 'Discord' } as Record<string, string>)[p] ?? p).join(', ') || 'Email'}</b></div>
        </div>

        <div className="adm-block">
          <div className="adm-label">Offre offerte à ce compte <small>(ses projets en profitent)</small></div>
          <div className="chips" role="radiogroup">
            {([null, 'team', 'founder'] as const).map((p) => (
              <button key={p ?? 'none'} className="chip" role="radio" aria-checked={offered === p} disabled={!!busy}
                onClick={() => offered !== p && void act('offer', { action: 'set_offered', userId: u.id, plan: p, until: null })}>
                {p ? PLAN_LABEL[p] : 'Aucune'}
              </button>
            ))}
          </div>
        </div>

        {!!u.groupList?.length && (
          <div className="adm-block">
            <div className="adm-label">Projets</div>
            <div className="adm-mini">
              {u.groupList.map((g) => (
                <button key={g.id} onClick={() => onOpenGroup(g.id)}>
                  <span><b>{g.name}</b><small>{g.owner ? 'Créateur' : g.role === 'admin' ? 'Admin' : g.role === 'guest' ? 'Invité' : 'Membre'} · {g.members} membres{g.deletedAt ? ' · supprimé' : ''}</small></span>
                  <PlanTag plan={g.plan} />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="adm-acts">
          <button className="adm-act a1" disabled={!!busy || !u.email} onClick={() => void act('reset', { action: 'reset_password', userId: u.id })}>
            {busy === 'reset' ? 'Envoi…' : 'Envoyer un lien de mot de passe'}<small>Email de réinitialisation</small>
          </button>
          {!u.confirmed && (
            <button className="adm-act a2" disabled={!!busy} onClick={() => void act('signup', { action: 'resend_signup', userId: u.id })}>
              {busy === 'signup' ? 'Envoi…' : 'Renvoyer l’email d’activation'}<small>Il n’a jamais confirmé</small>
            </button>
          )}
          <button className="adm-act a4" disabled={!!busy} onClick={() => setAsk('email')}>
            Changer son email<small>Les deux adresses sont prévenues</small>
          </button>
          {!self && (
            <button className="adm-act a5" disabled={!!busy} onClick={() => void act('ban', { action: 'ban', userId: u.id, on: !u.bannedUntil })}>
              {u.bannedUntil ? 'Réactiver le compte' : 'Suspendre le compte'}<small>{u.bannedUntil ? 'Il peut se reconnecter' : 'Il ne peut plus se connecter'}</small>
            </button>
          )}
          {!self && (
            <button className="adm-act a6" disabled={!!busy} onClick={() => setAsk('delete')}>
              Supprimer le compte<small>Retaper son email pour confirmer</small>
            </button>
          )}
        </div>
      </Modal>
      {ask === 'email' && (
        <PromptDialog title="Changer son email" confirm="Changer" onClose={() => setAsk(null)}
          fields={[{ name: 'email', label: 'Nouvelle adresse', type: 'email', initial: u.email ?? '', required: true }]}
          onSubmit={async (v) => { if (!(await run({ action: 'set_email', userId: u.id, email: v.email }))) return 'Adresse refusée'; reload() }} />
      )}
      {ask === 'delete' && (
        <PromptDialog title="Supprimer ce compte ?" confirm="Supprimer pour de bon" onClose={() => setAsk(null)}
          fields={[{ name: 'confirm', label: `Retape ${u.email}`, type: 'email', required: true }]}
          onSubmit={async (v) => {
            if (v.confirm.trim().toLowerCase() !== (u.email ?? '').toLowerCase()) return 'L’email ne correspond pas.'
            if (await run({ action: 'delete_user', userId: u.id, confirm: v.confirm })) onClose()
          }}>
          <p className="muted" style={{ margin: 0 }}>Son compte et ses données personnelles sont effacés. Ses projets partagés restent à l’équipe.</p>
        </PromptDialog>
      )}
    </>
  )
}

const DURATIONS: { label: string; days: number | null }[] = [
  { label: 'Sans fin', days: null },
  { label: '1 mois', days: 30 },
  { label: '1 an', days: 365 },
]

/** Fiche d'un projet : son offre (choisie par l'admin, payée, offerte) et ce qu'on peut y changer. */
function GroupCard({ group: g, run, onClose }: { group: AdminGroup; run: Run; onClose: () => void }) {
  const [days, setDays] = useState<number | null>(g.adminPlan?.until ? 30 : null)
  const [pick, setPick] = useState<PlanId>(g.adminPlan?.plan ?? g.plan)
  const [busy, setBusy] = useState(false)
  async function set(plan: PlanId | null) {
    setBusy(true)
    await run({ action: 'set_group_plan', groupId: g.id, plan, until: plan && days ? plusDays(days) : null })
    setBusy(false)
    onClose()
  }
  const b = g.billing
  return (
    <Modal title="Projet" onClose={onClose}>
      <div className="adm-head">
        <span className="adm-mark big" style={{ background: g.color ?? 'var(--accent)' }}>{g.name.slice(0, 1).toUpperCase()}</span>
        <span><b>{g.name}</b><small>{g.owner ? `Créé par ${g.owner.name}` : 'Sans créateur'}</small></span>
        <PlanTag plan={g.plan} late={b?.status === 'past_due'} />
      </div>
      <div className="adm-facts">
        <div>Membres<b>{g.members}</b></div>
        <div>Offre<b>{SOURCE[g.source]}</b></div>
        <div>{b?.status === 'past_due' ? 'Grâce jusqu’au' : 'Renouvelée le'}<b>{fmtDay(b?.status === 'past_due' ? b.graceUntil : b?.periodEnd ?? null)}</b></div>
      </div>
      {b?.stripe && <p className="adm-note">Ce projet paie par Stripe ({PLAN_LABEL[b.plan]}). Ton choix passe avant l’abonnement, sans rien changer côté Stripe.</p>}

      <div className="adm-block">
        <div className="adm-label">Forcer une offre</div>
        <div className="chips" role="radiogroup">
          {(['free', 'team', 'founder'] as const).map((p) => (
            <button key={p} className="chip" role="radio" aria-checked={pick === p} onClick={() => setPick(p)}>{PLAN_LABEL[p]}</button>
          ))}
        </div>
        <div className="adm-label" style={{ marginTop: 6 }}>Pendant</div>
        <div className="chips" role="radiogroup">
          {DURATIONS.map((d) => (
            <button key={d.label} className="chip" role="radio" aria-checked={days === d.days} onClick={() => setDays(d.days)}>{d.label}</button>
          ))}
        </div>
        {g.adminPlan && <p className="adm-note">{PLAN_LABEL[g.adminPlan.plan]} choisi par toi{g.adminPlan.until ? ` jusqu’au ${fmtDay(g.adminPlan.until)}` : ', sans fin'}.</p>}
      </div>

      <div className="adm-acts">
        <button className="adm-act a1" disabled={busy} onClick={() => void set(pick)}>
          {busy ? 'Enregistrement…' : `Passer en ${PLAN_LABEL[pick]}`}<small>{days ? `Pendant ${days === 30 ? '1 mois' : '1 an'}` : 'Sans date de fin'}</small>
        </button>
        {g.adminPlan && (
          <button className="adm-act a2" disabled={busy} onClick={() => void set(null)}>
            Rendre l’offre automatique<small>Abonnement ou offre offerte</small>
          </button>
        )}
        {g.deletedAt && (
          <button className="adm-act a3" disabled={busy} onClick={() => { setBusy(true); void run({ action: 'restore_group', groupId: g.id }).then(onClose) }}>
            Restaurer le projet<small>Supprimé le {fmtDay(g.deletedAt)}</small>
          </button>
        )}
      </div>
    </Modal>
  )
}
