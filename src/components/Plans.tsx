import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { useToast } from './Toast'
import { useStore } from '../lib/store'
import { IS_DESKTOP } from '../lib/updates'
import { clearOffer, pendingOffer } from '../lib/offerIntent'
import { tourDone } from '../lib/intro'
import { PLAN_LIMITS, type Billing, type Member, type NudgeKind, type Offer, type Plan } from '../lib/types'

/** Ouvre la fenêtre des offres (depuis n'importe où). */
export const openPlans = () => window.dispatchEvent(new Event('kollab:plans'))

/**
 * Rappel de mise à niveau, au moment où une limite de l'offre gêne.
 * auto = rappel venu de l'app (pas d'un clic) : coupé 7 jours après « Plus tard », un par jour au plus.
 */
export const nudge = (kind: NudgeKind, auto = false) => window.dispatchEvent(new CustomEvent('kollab:nudge', { detail: { kind, auto } }))

const SNOOZE_DAYS = 7
const store = {
  get(k: string) { try { return localStorage.getItem(k) } catch { return null } },
  set(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* rien */ } },
}
const today = () => new Date().toISOString().slice(0, 10)
/** Un rappel automatique peut-il s'afficher ? (pas coupé, et aucun autre aujourd'hui) */
function mayRemind(key: string) {
  const until = Number(store.get(`kollab-nudge:${key}`) ?? 0)
  return Date.now() > until && store.get('kollab-nudge-day') !== today()
}
const snooze = (key: string, days = SNOOZE_DAYS) => store.set(`kollab-nudge:${key}`, String(Date.now() + days * 86400e3))

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })

const PLAN_NAME: Record<Plan, string> = { free: 'Gratuit', team: 'Équipe', founder: 'Fondateur' }

type Ctx = { billing: Billing | null; refresh: () => Promise<Billing | null> }
const BillingCtx = createContext<Ctx>({ billing: null, refresh: async () => null })

/** Offre du projet ouvert. null tant que la base ne connaît pas les abonnements : rien n'est alors bloqué. */
export const useBilling = () => useContext(BillingCtx).billing

/** Fonctions réservées aux offres payantes ; vrai tant que l'offre n'est pas connue. */
export function usePlanAllows(feature: 'discord' | 'groupCalls') {
  const b = useBilling()
  return !b || PLAN_LIMITS[b.plan][feature]
}

/** Ouvre Stripe dans une petite fenêtre (le navigateur sur l'ordi). Kollab reste ouvert derrière. */
async function openStripe(url: string) {
  if (IS_DESKTOP) {
    const { openUrl } = await import('@tauri-apps/plugin-opener')
    await openUrl(url)
    return
  }
  const w = 520, h = 760
  const popup = window.open(url, 'kollab-paiement', `popup,width=${w},height=${h},left=${Math.round(window.screenX + (window.outerWidth - w) / 2)},top=${Math.round(window.screenY + (window.outerHeight - h) / 2)}`)
  if (!popup) window.location.assign(url)
}

/** Garde l'offre à jour, et montre la fenêtre des offres, le blocage et le bandeau d'impayé. */
export function BillingProvider({ children }: { children: ReactNode }) {
  const { backend, workspace, user } = useStore()
  const toast = useToast()
  const gid = workspace?.group.id
  const [billing, setBilling] = useState<Billing | null>(null)
  const [plans, setPlans] = useState(false)
  /** Offre cliquée sur le site, à mettre en avant dans la fenêtre. */
  const [chosen, setChosen] = useState<Offer | null>(null)
  const [lockOpen, setLockOpen] = useState(true)
  const [nudged, setNudged] = useState<NudgeKind | null>(null)
  const watch = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  const refresh = useCallback(async () => {
    const b = await backend.billingInfo().catch(() => null)
    setBilling(b)
    return b
  }, [backend])

  useEffect(() => {
    setBilling(null)
    setLockOpen(true)
    if (!gid) return
    void refresh()
    const onFocus = () => void refresh()
    window.addEventListener('focus', onFocus)
    // Retour de Stripe en pleine page : on prévient, puis on nettoie l'adresse.
    const q = new URLSearchParams(window.location.search)
    if (q.get('paiement') === 'ok') toast('Merci ! Ton offre s’active dans un instant.')
    if (q.has('paiement')) {
      q.delete('paiement')
      q.delete('groupe')
      window.history.replaceState(null, '', window.location.pathname + (q.size ? `?${q}` : '') + window.location.hash)
    }
    return () => window.removeEventListener('focus', onFocus)
  }, [gid, refresh, toast])

  useEffect(() => {
    const on = () => setPlans(true)
    window.addEventListener('kollab:plans', on)
    return () => window.removeEventListener('kollab:plans', on)
  }, [])
  useEffect(() => () => clearInterval(watch.current), [])

  /** Après l'ouverture de Stripe : on regarde l'offre toutes les 4 s pendant 10 min. */
  const waitForPayment = useCallback((before: Plan) => {
    clearInterval(watch.current)
    const started = Date.now()
    watch.current = setInterval(async () => {
      const b = await refresh()
      if (b && b.plan !== before) {
        clearInterval(watch.current)
        setPlans(false)
        toast(b.plan === 'free' ? 'Le projet est repassé en Gratuit' : `Offre ${PLAN_NAME[b.plan]} active. Merci !`)
      } else if (Date.now() - started > 10 * 60e3) clearInterval(watch.current)
    }, 4000)
  }, [refresh, toast])

  const pay = useCallback(async (offer: Offer) => {
    try {
      await openStripe(await backend.checkoutUrl(offer))
      waitForPayment(billing?.plan ?? 'free')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Paiement impossible')
    }
  }, [backend, billing?.plan, toast, waitForPayment])

  const portal = useCallback(async () => {
    try {
      await openStripe(await backend.billingPortalUrl())
      waitForPayment(billing?.plan ?? 'free')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Ouverture impossible')
    }
  }, [backend, billing?.plan, toast, waitForPayment])

  const me = workspace?.members.find((m) => m.id === user?.id)
  const isAdmin = me?.role === 'admin' || backend.mode === 'demo'
  const late = billing?.status === 'past_due' && billing.plan !== 'free'

  // Arrivée depuis un bouton d'offre du site : la fenêtre s'ouvre seule, l'offre déjà choisie.
  useEffect(() => {
    if (!billing || !workspace) return
    const o = pendingOffer()
    if (!o) return
    clearOffer()
    if (billing.plan !== 'free' || !isAdmin) {
      if (user && !tourDone(user.id) && !user.onboarded) window.dispatchEvent(new Event('kollab:tour'))
      return
    }
    setChosen(o)
    setPlans(true)
  }, [billing, workspace, isAdmin, user])

  const closePlans = useCallback(() => {
    setPlans(false)
    // La visite de l'app attendait la fin du choix d'offre.
    if (chosen && user && !tourDone(user.id) && !user.onboarded) window.dispatchEvent(new Event('kollab:tour'))
    setChosen(null)
  }, [chosen, user])

  // Rappels de mise à niveau : seulement pour un groupe en Gratuit (ou en fin d'essai).
  useEffect(() => {
    const on = async (e: Event) => {
      const { kind, auto } = (e as CustomEvent<{ kind: NudgeKind; auto: boolean }>).detail
      const b = auto ? await refresh() : billing
      if (!b || !gid || kind === 'trial') return
      if (b.plan !== 'free') return
      if (auto) {
        const full = b.storageUsed != null && b.storageLimit ? b.storageUsed / b.storageLimit : 0
        if (kind === 'storage' && full < 0.8) return
        if (!mayRemind(`${gid}:${kind}`)) return
        store.set('kollab-nudge-day', today())
      }
      setNudged(kind)
    }
    window.addEventListener('kollab:nudge', on)
    return () => window.removeEventListener('kollab:nudge', on)
  }, [billing, refresh, gid])

  // Fin d'essai : un rappel 3 jours avant, pour les admins, une seule fois.
  const trialKey = gid && billing?.trialEnd ? `${gid}:trial:${billing.trialEnd.slice(0, 10)}` : null
  useEffect(() => {
    if (!trialKey || !isAdmin || billing?.plan !== 'team' || !billing.trialEnd) return
    const left = new Date(billing.trialEnd).getTime() - Date.now()
    if (left > 3 * 86400e3 || left < 0 || !mayRemind(trialKey)) return
    store.set('kollab-nudge-day', today())
    snooze(trialKey, 365)
    setNudged('trial')
  }, [trialKey, isAdmin, billing?.plan, billing?.trialEnd])

  return (
    <BillingCtx.Provider value={{ billing, refresh }}>
      {children}
      {billing?.locked && (
        <button className="plan-bar" onClick={() => setLockOpen(true)}>
          <Icon name="lock" size={16} />
          <span><b>Lecture seule :</b> ce groupe dépasse l'offre {PLAN_NAME[billing.plan]}</span>
        </button>
      )}
      {late && !billing.locked && (
        <button className="plan-bar" onClick={() => void (isAdmin ? portal() : undefined)}>
          <Icon name="lock" size={16} />
          <span><b>Paiement refusé.</b> Le groupe reste ouvert jusqu'au {new Date(billing.graceUntil ?? Date.now()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}.{isAdmin ? ' Mettre à jour la carte' : ''}</span>
        </button>
      )}
      {plans && billing && workspace && (
        <PlansDialog billing={billing} groupName={workspace.group.name} isAdmin={isAdmin} chosen={chosen} onPay={pay} onPortal={portal} onClose={closePlans} />
      )}
      {nudged && billing && !plans && (
        <NudgeDialog
          kind={nudged}
          billing={billing}
          isAdmin={isAdmin}
          onPay={() => { setNudged(null); void pay('team_month') }}
          onPortal={() => { setNudged(null); void portal() }}
          onLater={() => { if (gid && nudged !== 'trial') snooze(`${gid}:${nudged}`); setNudged(null) }}
          onClose={() => setNudged(null)}
        />
      )}
      {billing?.locked && lockOpen && !plans && (
        <LockDialog billing={billing} isAdmin={isAdmin} onPay={() => void pay('team_month')} onClose={() => setLockOpen(false)} />
      )}
    </BillingCtx.Provider>
  )
}

/** Fenêtre au centre avec les trois offres (piste A). */
function PlansDialog({ billing, groupName, isAdmin, chosen, onPay, onPortal, onClose }: {
  billing: Billing; groupName: string; isAdmin: boolean; chosen: Offer | null
  onPay: (o: Offer) => Promise<void>; onPortal: () => Promise<void>; onClose: () => void
}) {
  const paid = billing.plan !== 'free'
  const founderOpen = billing.founderLeft > 0 && Date.now() < Date.UTC(2027, 4, 1)
  // Offre cochée : celle venue du site, sinon l'offre payée, sinon Équipe (la plus courante).
  const [sel, setSel] = useState<Plan>(chosen === 'founder' ? 'founder' : chosen ? 'team' : paid ? billing.plan : 'team')
  const [yearly, setYearly] = useState(chosen ? chosen === 'team_year' : billing.period === 'year')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const offer: Offer | null = sel === 'team' ? (yearly ? 'team_year' : 'team_month') : sel === 'founder' ? 'founder' : null
  const go = async () => {
    if (!offer) return
    setBusy(true)
    await onPay(offer)
    setBusy(false)
  }

  // Récap : ce que le groupe paie, et quand.
  const trial = sel === 'team' && !billing.trialUsed
  const firstDay = shortDate(new Date(Date.now() + 30 * 86400e3).toISOString()).replace(/^1 /, '1er ')
  const amount = sel === 'founder' ? '47,88 €' : yearly ? '95,88 €' : '9,99 €'
  const every = sel === 'team' && !yearly ? 'chaque mois' : 'chaque année'
  const title = sel === 'free' ? 'Gratuit' : sel === 'founder' ? 'Fondateur · à l’année' : `Équipe · ${yearly ? 'à l’année' : 'au mois'}`

  let action: ReactNode
  if (!isAdmin) action = <button className="btn plans-pay" disabled>Seul un admin peut payer</button>
  else if (paid) action = <button className="btn plans-pay" onClick={() => void onPortal()}>{sel === billing.plan ? 'Gérer l’abonnement' : 'Changer depuis l’abonnement'}</button>
  else if (sel === 'free') action = <button className="btn plans-pay" disabled>Offre actuelle</button>
  else if (sel === 'founder' && !founderOpen) action = <button className="btn plans-pay" disabled>Fondateur complet</button>
  else action = <button className="btn plans-pay" disabled={busy} onClick={() => void go()}>{busy ? 'Ouverture…' : trial ? 'Essayer 30 jours' : 'Continuer vers le paiement'}</button>

  const row = (plan: Plan, name: string, info: string, price: ReactNode, tag?: string, off = false) => (
    <label className={`plans-row plans-row-${plan}${sel === plan ? ' on' : ''}${off ? ' off' : ''}`}>
      <input type="radio" name="plans-offre" checked={sel === plan} disabled={off} onChange={() => setSel(plan)} />
      <span className="plans-row-text"><b>{name}{tag && <em>{tag}</em>}</b><span>{info}</span></span>
      <span className="plans-row-price">{price}</span>
    </label>
  )

  return createPortal(
    <div className="modal-back sheet-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal plans" role="dialog" aria-modal="true" aria-labelledby="plans-title">
        <div className="plans-head">
          <div>
            <h2 id="plans-title">{chosen ? `Dernière étape : l’offre de ${groupName}` : `Choisis l’offre de ${groupName}`}</h2>
            <p className="muted">{billing.members} membre{billing.members > 1 ? 's' : ''} · offre {PLAN_NAME[billing.plan]} aujourd’hui</p>
          </div>
          <button className="icon-btn plans-close" aria-label="Fermer" onClick={onClose}><Icon name="close" size={18} /></button>
        </div>

        <div className="plans-body">
          <div className="plans-list">
            <div className={`plans-team${sel === 'team' ? ' on' : ''}`}>
              {row('team', 'Équipe', '25 membres · 20 Go · Discord · appels à plusieurs',
                <>{yearly && <s>9,99 €</s>}<b>{yearly ? '7,99 €' : '9,99 €'}</b><small>/mois</small></>,
                billing.plan === 'team' ? (billing.trialEnd ? `Essai · ${shortDate(billing.trialEnd)}` : 'Actuelle') : billing.trialUsed ? undefined : '30 jours offerts')}
              {sel === 'team' && (
                <div className="plans-period" role="group" aria-label="Paiement">
                  <button className={yearly ? '' : 'on'} aria-pressed={!yearly} onClick={() => setYearly(false)}><span className="wide">Chaque mois · </span>9,99 €<span className="narrow"> /mois</span></button>
                  <button className={yearly ? 'on' : ''} aria-pressed={yearly} onClick={() => setYearly(true)}><span className="wide">Chaque année · 95,88 € · </span><span className="narrow">Annuel </span>-20 %</button>
                </div>
              )}
            </div>
            {row('founder', 'Fondateur', 'Tout Équipe, prix bloqué · payé à l’année',
              <><b>3,99 €</b><small>/mois</small></>,
              billing.plan === 'founder' ? 'Actuelle' : founderOpen ? `${billing.founderLeft} place${billing.founderLeft > 1 ? 's' : ''} sur 20` : 'Complet',
              !founderOpen && billing.plan !== 'founder')}
            {row('free', 'Gratuit', '5 membres · 1 Go · appels à deux · sans Discord', <b>0 €</b>, billing.plan === 'free' ? 'Actuelle' : undefined)}
          </div>

          <aside className="plans-recap" aria-live="polite">
            <div className="plans-recap-head"><span>Ce que tu paies</span><b>{title}</b></div>
            {sel === 'free' ? (
              <div className="plans-recap-lines"><div><span>Chaque mois</span><b className="ok">0 €</b></div></div>
            ) : paid ? (
              <div className="plans-recap-lines">
                <div><span>Offre actuelle</span><b>{PLAN_NAME[billing.plan]}</b></div>
                {billing.periodEnd && <div><span>Prochain paiement</span><b>{shortDate(billing.periodEnd)}</b></div>}
              </div>
            ) : (
              <div className="plans-recap-lines">
                <div><span>Aujourd’hui</span><b className={trial ? 'ok' : ''}>{trial ? '0 €' : amount}</b></div>
                {trial && <div className="wide"><span>Essai gratuit</span><b>30 jours</b></div>}
                <i />
                {trial ? <div><span>Le {firstDay}</span><b>{amount}</b></div> : null}
                <div className={`soft${trial ? ' wide' : ''}`}><span>Puis</span><span>{amount} {every}</span></div>
              </div>
            )}
            <p className="plans-recap-note">
              {sel === 'free' ? (paid ? 'Pour revenir à Gratuit, résilie l’abonnement : rien n’est supprimé.' : 'Jusqu’à 5 membres. Passe à Équipe quand il en faut plus.')
                : paid ? 'Changement d’offre, factures et carte dans ton abonnement.'
                : trial ? `Carte demandée maintenant, rien n’est prélevé avant le ${firstDay}. Résiliable en un clic, même pendant l’essai.`
                : sel === 'founder' ? 'Prix bloqué tant que tu restes. Résiliable en un clic.'
                : 'Renouvellement automatique. Résiliable en un clic.'}
            </p>
            {action}
            <span className="plans-recap-foot">
              Paiement sécurisé par Stripe
              {isAdmin && billing.hasCustomer && !paid && <> · <button className="link-btn" onClick={() => void onPortal()}>Factures</button></>}
            </span>
          </aside>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** Groupe au-delà de son offre : lecture seule, rien n'est supprimé (piste A). */
function LockDialog({ billing, isAdmin, onPay, onClose }: { billing: Billing; isAdmin: boolean; onPay: () => void; onClose: () => void }) {
  const { workspace } = useStore()
  const navigate = useNavigate()
  const members = workspace?.members ?? []
  const extra = members.length - 4
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div className="modal-back sheet-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal lock-card" role="dialog" aria-modal="true" aria-labelledby="lock-title">
        <button className="icon-btn plans-close" aria-label="Voir en lecture seule" onClick={onClose}><Icon name="close" size={18} /></button>
        <div className="lock-faces" aria-hidden="true">
          {members.slice(0, 4).map((m) => <Avatar key={m.id} member={m} size={44} />)}
          {extra > 0 && <span className="lock-more">+{extra}</span>}
        </div>
        <div>
          <h2 id="lock-title">{billing.members} membres, l'offre {PLAN_NAME[billing.plan]} en permet {billing.memberLimit}</h2>
          <p className="muted">Le groupe est en lecture seule. Rien n'est supprimé : tout revient dès le passage à Équipe.</p>
        </div>
        <div className="lock-meter">
          <div><span>Membres</span><b>{billing.members} / {billing.memberLimit}</b></div>
          <i><span style={{ width: '100%' }} /></i>
        </div>
        {isAdmin ? (
          <div className="lock-actions">
            <button className="btn big" onClick={onPay}>Passer à Équipe · 9,99 €/mois</button>
            <button className="btn soft" onClick={() => { onClose(); navigate('/equipe') }}>Retirer des membres</button>
            <button className="link-btn" onClick={() => { onClose(); openPlans() }}>Voir toutes les offres</button>
          </div>
        ) : (
          <p className="lock-note">Seul un admin du groupe peut payer. Préviens-le pour rouvrir le groupe.</p>
        )}
      </div>
    </div>,
    document.body,
  )
}

const mo = (bytes: number) => (bytes >= 2 ** 30 ? `${(bytes / 2 ** 30).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Go` : `${Math.round(bytes / 2 ** 20)} Mo`)
const dayName = (d: Date) => d.toLocaleDateString('fr-FR', { weekday: 'long' })

/** Rappel de mise à niveau (piste A) : une image de ce qui manque, une phrase, un bouton. Fin d'essai : frise et montant. */
function NudgeDialog({ kind, billing, isAdmin, onPay, onPortal, onLater, onClose }: {
  kind: NudgeKind; billing: Billing; isAdmin: boolean
  onPay: () => void; onPortal: () => void; onLater: () => void; onClose: () => void
}) {
  const { workspace, backend } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const members: Member[] = workspace?.members ?? []
  const channels = (workspace?.channels ?? []).slice(0, 3)
  const used = billing.storageUsed ?? 0
  const limit = billing.storageLimit ?? PLAN_LIMITS.free.storageGb * 2 ** 30
  const price = billing.period === 'year' ? '95,88 €' : '9,99 €'
  const trialEnd = billing.trialEnd ? new Date(billing.trialEnd) : null

  const ask = async () => {
    setAsking(true)
    try {
      const n = await backend.askUpgrade(kind)
      toast(n < 0 ? 'Admin déjà prévenu aujourd’hui' : n === 0 ? 'Aucun autre admin à prévenir' : 'Admin prévenu')
      onClose()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Impossible de prévenir l’admin')
    } finally {
      setAsking(false)
    }
  }

  let art: ReactNode, title: string, text: string
  if (kind === 'discord') {
    art = (
      <div className="nudge-art discord">
        <div className="nudge-chans">
          {(channels.length ? channels : [{ id: 'g', name: 'général' }]).map((c, i) => (
            <div key={c.id} style={{ marginLeft: i === 1 ? 22 : 0 }}><b>#</b> {c.name}<span>{i === 0 ? 'Kollab ⇄ Discord' : ''}</span></div>
          ))}
        </div>
      </div>
    )
    title = 'Ton chat et Discord, dans les deux sens'
    text = 'Les messages passent d’un côté à l’autre, salon par salon. C’est dans l’offre Équipe.'
  } else if (kind === 'calls') {
    art = (
      <div className="nudge-art violet">
        <div className="nudge-call">{members.slice(0, 4).map((m, i) => <span key={m.id} className={i < 3 ? 'live' : ''}><Avatar member={m} size={52} /></span>)}</div>
      </div>
    )
    title = 'Les appels à plusieurs sont dans Équipe'
    text = 'À deux, c’est gratuit. Pour appeler tout le salon, passe à Équipe.'
  } else if (kind === 'members') {
    art = (
      <div className="nudge-art coral">
        <div className="nudge-faces">{members.slice(0, 5).map((m) => <Avatar key={m.id} member={m} size={46} />)}<span className="nudge-seat">+</span></div>
      </div>
    )
    title = `${billing.members} membres sur ${billing.memberLimit}`
    text = `Pour inviter une ${billing.memberLimit + 1}ᵉ personne, passe à Équipe : jusqu’à ${PLAN_LIMITS.team.members} membres.`
  } else if (kind === 'storage') {
    const docs = workspace?.documents ?? []
    const sum = (f: (mime: string) => boolean) => docs.filter((d) => f(d.mime)).reduce((a, d) => a + (d.size ?? 0), 0)
    const pdf = sum((m) => m === 'application/pdf'), img = sum((m) => m.startsWith('image/')), other = Math.max(0, used - pdf - img)
    const pct = (n: number) => `${Math.min(100, (n / limit) * 100)}%`
    art = (
      <div className="nudge-art yellow">
        <div className="nudge-disk">
          <div><span>Fichiers du groupe</span><b>{mo(used)} / {mo(limit)}</b></div>
          <i><span style={{ width: pct(pdf), background: '#5546E0' }} /><span style={{ width: pct(img), background: '#FF7262' }} /><span style={{ width: pct(other), background: '#1ABC9C' }} /></i>
          <p>{pdf >= 2 ** 20 && <em>PDF {mo(pdf)}</em>}{img >= 2 ** 20 && <em>Images {mo(img)}</em>}{other >= 2 ** 20 && <em>Autres {mo(other)}</em>}</p>
        </div>
      </div>
    )
    title = used >= limit ? 'Plus de place pour les fichiers' : `Plus que ${mo(Math.max(0, limit - used))} de place`
    text = `Équipe donne ${PLAN_LIMITS.team.storageGb} Go. Tu peux aussi faire du tri dans les fichiers.`
  } else {
    const end = trialEnd ?? new Date()
    const start = new Date(end.getTime() - 30 * 86400e3)
    const days = Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86400e3))
    art = (
      <div className="nudge-trial">
        <div className="nudge-line" style={{ ['--done' as string]: `${Math.min(100, ((30 - days) / 30) * 100)}%` }}>
          <div><b>{start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</b><span>Début</span></div>
          <div><b>Aujourd’hui</b><span>{days ? `J-${days}` : 'Dernier jour'}</span></div>
          <div><b>{end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</b><span>{price}</span></div>
        </div>
        <div className="nudge-bill"><span>Prochain paiement</span><b>{price} le {shortDate(end.toISOString())}</b></div>
      </div>
    )
    title = days <= 1 ? 'Ton essai se termine demain' : `Ton essai se termine ${dayName(end)}`
    text = `Ensuite, l’offre Équipe continue à ${price}/${billing.period === 'year' ? 'an' : 'mois'}. Rien à faire pour la garder.`
  }

  return createPortal(
    <div className="modal-back sheet-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal nudge-card" role="dialog" aria-modal="true" aria-labelledby="nudge-title">
        <button className="icon-btn plans-close" aria-label="Fermer" onClick={onClose}><Icon name="close" size={18} /></button>
        {art}
        <div>
          <h2 id="nudge-title">{title}</h2>
          <p className="muted">{text}</p>
        </div>
        {kind === 'trial' ? (
          <>
            <div className="lock-actions">
              <button className="btn big" onClick={onClose}>Garder Équipe</button>
              <button className="btn soft" onClick={onPortal}>Gérer l’abonnement</button>
            </div>
            <p className="lock-note">Résiliable en un clic avant le {trialEnd ? shortDate(trialEnd.toISOString()) : 'terme'}.</p>
          </>
        ) : isAdmin ? (
          <>
            <div className="lock-actions">
              <button className="btn big" onClick={onPay}>{billing.trialUsed ? 'Passer à Équipe' : 'Essayer Équipe 30 jours'}</button>
              {kind === 'storage' && <button className="btn soft" onClick={() => { onClose(); navigate('/documents') }}>Faire du tri</button>}
              <button className="link-btn" onClick={onLater}>Plus tard</button>
            </div>
            <p className="lock-note">{billing.trialUsed ? 'Puis' : '30 jours offerts, puis'} 9,99 €/mois. Résiliable en un clic.</p>
          </>
        ) : (
          <>
            <div className="lock-actions">
              <button className="btn big" disabled={asking} onClick={() => void ask()}>{asking ? 'Envoi…' : 'Prévenir l’admin'}</button>
              <button className="link-btn" onClick={onLater}>Plus tard</button>
            </div>
            <p className="lock-note">Seul un admin du groupe peut changer l’offre.</p>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
