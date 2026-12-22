import { useCallback, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { boardProgress } from '../lib/sprints'
import { NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { DEMO_SESSION, leaveDemo, useStore } from '../lib/store'
import { PRESENCE, liveStatus, presenceOf, type Member } from '../lib/types'
import { AppTour } from './AppTour'
import { Avatar } from './Avatar'
import { DesktopMenu } from './DesktopMenu'
import { Icon, type IconName } from './Icon'
import { LogoMark } from './Logo'
import { NewProjectDialog } from './NewProjectDialog'
import { hasWizardDraft } from './ProjectWizard'
import { PhoneAccount } from './PhoneAccount'
import { usePhone } from './Modal'
import { Popover } from './Popover'
import { ProjectMark } from './ProjectMark'
import { NotificationBell, usePushOpen } from './Notifications'
import { QuickAdd } from './QuickAdd'
import { askNewTask } from '../lib/newTask'
import { InviteDialog } from './InviteDialog'
import { ShareClientHost, openShareClient } from './ShareClientDialog'
import { CommandPalette, openSearch } from './CommandPalette'
import { CallProvider } from '../lib/calls'
import { CallButtons, CallLayer } from './Call'
import { PresenceDot, PresenceFlyout } from './Presence'
import { StatusSheet, untilLabel } from './StatusSheet'
import { Dock, DockToggle, useRail, useUnreadChat } from './Dock'
import { OfflineBar } from './OfflineBar'
import { BillingProvider, nudge, openPlans, useBilling } from './Plans'
import { usePlatformAdmin } from '../pages/Admin'
import { useDialog } from '../lib/useDialog'

const NAV: { to: string; label: string; icon: IconName; more?: boolean }[] = [
  { to: '/', label: 'Accueil', icon: 'home' },
  { to: '/tableau', label: 'Tableau', icon: 'board' },
  { to: '/sprints', label: 'Sprints', icon: 'sprint', more: true },
  { to: '/planning', label: 'Planning', icon: 'calendar', more: true },
  { to: '/feuille-de-route', label: 'Feuille de route', icon: 'route', more: true },
  { to: '/revues', label: 'Revues', icon: 'pr', more: true },
  { to: '/chat', label: 'Chat', icon: 'chat' },
  { to: '/documents', label: 'Documents', icon: 'doc', more: true },
  { to: '/equipe', label: 'Équipe', icon: 'group', more: true },
]

/** Barre du bas sur téléphone, dans l'ordre de la maquette. */
const TABS = ['/', '/tableau', '/chat'].map((to) => NAV.find((n) => n.to === to)!)

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

const ROLE_LABEL = { admin: 'Admin', member: 'Membre', guest: 'Invité' } as const

/** Écran « Tes projets », avec le clavier d'une fenêtre. */
function ProjectsScreen({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const dialog = useDialog<HTMLDivElement>(onClose)
  return createPortal(
    <div className="wizard-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} className="wizard projects-screen" role="dialog" aria-modal="true" aria-labelledby="projects-title">{children}</div>
    </div>,
    document.body,
  )
}

/** En haut à gauche : le projet ouvert ; un clic montre tous les projets en grand. */
function ProjectSwitcher({ onNew, compact = false }: { onNew: (mode: 'create' | 'join') => void; compact?: boolean }) {
  const { workspace, groups, switchGroup, notifications } = useStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  if (!workspace) return null
  const g = workspace.group
  const role = groups.find((x) => x.id === g.id)?.role
  const openTasks = workspace.tasks.filter((t) => t.status !== 'done').length
  const progress = boardProgress(workspace)
  const pct = progress.pct
  const unread = notifications.filter((n) => !n.readAt && (!n.groupId || n.groupId === g.id)).length
  const others = groups.filter((p) => p.id !== g.id)
  const count = workspace.members.length
  return (
    <div className={compact ? 'switcher compact' : 'switcher'}>
      <button className="switcher-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} data-tour="project">
        <ProjectMark id={g.id} logoUrl={g.logoUrl} color={g.color} size={compact ? 32 : 34} radius={compact ? 9 : undefined} />
        <span className="switcher-text">
          <strong>{g.name}</strong>
          <span>{count} membre{count > 1 ? 's' : ''}{role ? ` · ${ROLE_LABEL[role]}` : ''}</span>
        </span>
        <Icon name="chevron" size={16} />
      </button>
      {open && (
        <ProjectsScreen onClose={() => setOpen(false)}>
            <header className="pj-head">
              <button className="wz-text-btn accent" onClick={() => setOpen(false)}>Fermer</button>
            </header>
            <div className="pj-body">
              <h1 id="projects-title" className="wz-title">Tes projets</h1>
              <button className="pj-current" aria-current="true" onClick={() => setOpen(false)}>
                <span className="pj-current-top">
                  <ProjectMark id={g.id} logoUrl={g.logoUrl} color={g.color} size={64} radius={18} />
                  <span className="pj-name"><strong>{g.name}</strong><span>{count} membre{count > 1 ? 's' : ''}{role ? ` · ${ROLE_LABEL[role]}` : ''}</span></span>
                  <span className="pj-open">Ouvert</span>
                </span>
                <span className="pj-stats">
                  <span><b style={{ color: 'var(--doing-ink)' }}>{openTasks}</b>tâche{openTasks > 1 ? 's' : ''} ouverte{openTasks > 1 ? 's' : ''}</span>
                  <span><b style={{ color: 'var(--ok-ink)' }}>{pct} %</b>{progress.scope}</span>
                  <span><b style={{ color: 'var(--danger-ink)' }}>{unread}</b>non lu{unread > 1 ? 's' : ''}</span>
                </span>
              </button>
              <div className="pj-grid">
                {others.map((p) => (
                  <button key={p.id} className="pj-card" onClick={() => { setOpen(false); void switchGroup(p.id).then(() => navigate('/')) }}>
                    <ProjectMark id={p.id} logoUrl={p.logoUrl} color={p.color} size={52} radius={15} />
                    <strong>{p.name}</strong>
                    <span>{p.memberCount != null ? `${p.memberCount} membre${p.memberCount > 1 ? 's' : ''} · ` : ''}{ROLE_LABEL[p.role]}</span>
                  </button>
                ))}
                <button className="pj-card pj-add" onClick={() => { setOpen(false); onNew('create') }}>
                  <span className="pj-add-icon" style={{ background: 'var(--text)', color: 'var(--surface)' }}><Icon name="plus" size={20} /></span>
                  <strong>Nouveau projet</strong>
                </button>
                <button className="pj-card pj-add" onClick={() => { setOpen(false); onNew('join') }}>
                  <span className="pj-add-icon" style={{ background: '#FFD23F', color: '#14142B' }}><Icon name="door" size={20} /></span>
                  <strong>Rejoindre avec un code</strong>
                </button>
              </div>
              <button className="link-btn pj-settings hide-phone" onClick={() => { setOpen(false); navigate('/projet') }}>Réglages de {g.name}</button>
            </div>
        </ProjectsScreen>
      )}
    </div>
  )
}

/** En haut à droite : les membres, ceux en ligne d'abord. */
export function MembersStack() {
  const { workspace, online, user } = useStore()
  const me = user?.id ?? 'me'
  const navigate = useNavigate()
  if (!workspace) return null
  const sorted = [...workspace.members].sort((a, b) => Number(online.includes(b.id)) - Number(online.includes(a.id)))
  // Dans la pile, seulement les personnes en ligne : le chiffre et les visages disent la même chose.
  const shown = sorted.filter((m) => online.includes(m.id)).slice(0, 5)
  const rest = sorted.length - shown.length
  const onlineCount = workspace.members.filter((m) => online.includes(m.id)).length
  const admin = (workspace.members.find((m) => m.id === user?.id) ?? workspace.members[0])?.role === 'admin'
  const row = (m: Member) => {
    const on = online.includes(m.id)
    return (
      <div className="pop-member" key={m.id}>
        <Avatar member={m} size={30} online={on} />
        <span className="pop-grow">
          <strong>{m.name}</strong>
          <span className="muted">{liveStatus(m) || (on ? PRESENCE[presenceOf(m)].label : 'Hors ligne')}{m.title ? ` · ${m.title}` : ''}</span>
        </span>
        {on && m.id !== me && <CallButtons targets={[m.id]} channelId={null} label={m.name} size="sm" />}
      </div>
    )
  }
  return (
    <Popover
      label="Membres du projet"
      className={workspace.members.length > 1 ? 'members-pop' : 'members-pop solo'}
      button={({ open, toggle }) => (
        <button className="members-btn" aria-expanded={open} onClick={toggle} aria-label={`${workspace.members.length} membres, ${onlineCount} en ligne`} data-tour="members">
          {workspace.members.length > 1 && <span className="members-online"><b>{onlineCount}</b> en ligne</span>}
          <span className="stack-avatars">
            {shown.map((m) => <Avatar key={m.id} member={m} size={30} online={online.includes(m.id)} />)}
            {rest > 0 && <span className="avatar more" title={`${rest} hors ligne`}>+{rest}</span>}
          </span>
        </button>
      )}
    >
      {(close) => (
        <>
          <p className="pop-title">{workspace.members.length} membre{workspace.members.length > 1 ? 's' : ''} · {onlineCount} en ligne</p>
          <div className="pop-scroll">{sorted.map(row)}</div>
          <hr />
          <button role="menuitem" className="pop-item" onClick={() => { close(); window.dispatchEvent(new Event('kollab:invite')) }}>
            <Icon name="plus" size={18} /> Inviter
          </button>
          {admin && (
            <button role="menuitem" className="pop-item" onClick={() => { close(); openShareClient() }}>
              <Icon name="share" size={18} /> Partager avec un client
            </button>
          )}
          <button role="menuitem" className="pop-item" onClick={() => { close(); navigate('/equipe') }}>
            <Icon name="group" size={18} /> Voir l'équipe
          </button>
        </>
      )}
    </Popover>
  )
}

/** En bas à gauche (en haut sur téléphone) : le profil et son menu. */
function ProfileMenu({ compact = false }: { compact?: boolean }) {
  const { workspace, user, online, backend } = useStore()
  const navigate = useNavigate()
  const phone = usePhone()
  const [account, setAccount] = useState(false)
  const [presenceOpen, setPresenceOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const me = workspace?.members.find((m) => m.id === user?.id) ?? workspace?.members[0]
  const pres = presenceOf(me)
  const go = (close: () => void, to: string) => { close(); navigate(to) }
  return (
    <>
    <Popover
      label="Mon compte"
      className={compact ? 'profile-pop compact' : 'profile-pop'}
      button={({ open, toggle }) => (
        <button className="profile-btn" aria-expanded={open} aria-haspopup="menu" onClick={() => { setPresenceOpen(false); toggle() }} aria-label="Mon compte" data-tour="profile">
          <Avatar member={me} size={compact ? 32 : 34} online={!!me && online.includes(me.id)} />
          {!compact && (
            <span className="switcher-text">
              <strong>{me?.name}</strong>
              <span>{user?.email ?? 'Mon compte'}</span>
            </span>
          )}
        </button>
      )}
    >
      {(close) => (
        <>
          <div className="pop-head">
            <Avatar member={me} size={38} />
            <span className="pop-grow">
              <strong>{me?.name}</strong>
              <span className="muted">{user?.email ?? 'Compte de démonstration'}</span>
            </span>
          </div>
          <div className="pres-wrap">
            <button role="menuitem" className="pop-item pres-item" aria-expanded={presenceOpen} aria-haspopup="menu" onClick={() => setPresenceOpen((o) => !o)}>
              <PresenceDot status={pres} className="pres-ic" />
              <span className="pop-grow"><b>{PRESENCE[pres].label}</b>{me?.presenceUntil && pres !== 'available' && <span className="muted"> {untilLabel(me.presenceUntil)}</span>}</span>
              <span className="pres-chev"><Icon name="chevron" size={16} /></span>
            </button>
            {presenceOpen && me && <PresenceFlyout me={me} onDone={() => { setPresenceOpen(false); close() }} />}
          </div>
          <button role="menuitem" className="pop-item" onClick={() => { close(); setStatusOpen(true) }}>
            <Icon name="edit" size={18} /> {liveStatus(me) ? <span className="pop-grow">{liveStatus(me)}</span> : 'Message de statut'}
          </button>
          <hr />
          <button role="menuitem" className="pop-item" onClick={() => { if (phone) { close(); setAccount(true) } else go(close, '/reglages#profil') }}><Icon name="user" size={18} /> Mon profil</button>
          <button role="menuitem" className="pop-item" onClick={() => go(close, '/reglages#comptes')}><Icon name="link" size={18} /> Comptes liés</button>
          <button role="menuitem" className="pop-item" onClick={() => go(close, '/reglages#apparence')}><Icon name="palette" size={18} /> Apparence</button>
          <button role="menuitem" className="pop-item" onClick={() => go(close, '/reglages')}><Icon name="settings" size={18} /> Réglages du compte</button>
          {!DEMO_SESSION && <button role="menuitem" className="pop-item" onClick={() => { close(); openPlans() }}><Icon name="sparkle" size={18} /> Offre et paiement</button>}
          <hr />
          <button role="menuitem" className="pop-item" onClick={() => { close(); window.dispatchEvent(new Event('kollab:tour')) }}><Icon name="play" size={18} /> Revoir la visite</button>
          <button role="menuitem" className="pop-item" onClick={() => { close(); if (DEMO_SESSION) leaveDemo(); else void backend.signOut() }}>
            <Icon name="logout" size={18} /> {DEMO_SESSION ? 'Quitter la démo' : 'Se déconnecter'}
          </button>
        </>
      )}
    </Popover>
    {account && <PhoneAccount onClose={() => setAccount(false)} />}
    {statusOpen && me && <StatusSheet me={me} onClose={() => setStatusOpen(false)} />}
    </>
  )
}

/** Groupe Gratuit déjà plein : le rappel « membres » remplace la fenêtre d'invitation. */
function InviteOrNudge({ onClose }: { onClose: () => void }) {
  const billing = useBilling()
  const full = !!billing && billing.plan === 'free' && billing.members >= billing.memberLimit
  useEffect(() => {
    if (!full) return
    nudge('members')
    onClose()
  }, [full, onClose])
  return full ? null : <InviteDialog onClose={onClose} />
}

export function Layout() {
  const { workspace, user, backend } = useStore()
  usePushOpen()
  const [creating, setCreating] = useState<null | 'create' | 'join'>(() => (hasWizardDraft() ? 'create' : null))
  const [inviting, setInviting] = useState(false)
  const [account, setAccount] = useState(false)
  useEffect(() => {
    const on = () => setInviting(true)
    window.addEventListener('kollab:invite', on)
    return () => window.removeEventListener('kollab:invite', on)
  }, [])
  const openNew = useCallback(() => setCreating('create'), [])
  const { pathname } = useLocation()
  const canWrite = !!workspace && workspace.members.find((m) => m.id === (user?.id ?? 'me'))?.role !== 'guest'
  const unread = useUnreadChat()
  const rail = useRail()
  // Une page s'ouvre en haut, pas là où la précédente était défilée. Le retour garde sa place.
  const back = useNavigationType() === 'POP'
  useLayoutEffect(() => {
    if (!back) window.scrollTo(0, 0)
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  const platformAdmin = usePlatformAdmin()
  const myOpen = workspace?.tasks.filter((t) => t.assigneeIds.includes(user?.id ?? 'me') && t.status !== 'done').length ?? 0

  return (
    <CallProvider>
    <BillingProvider>
    <div className={rail ? 'shell rail' : 'shell'}>
      <nav className="sidebar" aria-label="Navigation principale">
        <div className="brand"><LogoMark size={24} /> <span>Kollab</span></div>
        <ProjectSwitcher onNew={setCreating} />
        <button className="nav-search" title="Rechercher" onClick={openSearch}>
          <Icon name="search" size={18} />
          <span>Rechercher</span>
          <kbd>{IS_MAC ? '⌘' : 'Ctrl'} K</kbd>
        </button>
        <div className="nav-list" data-tour="nav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} title={n.label} className={({ isActive }) => `nav${isActive ? ' active' : ''}`}>
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
              {n.to === '/chat' && unread > 0 && <span className="badge" aria-label={`${unread} message${unread > 1 ? 's' : ''} non lu${unread > 1 ? 's' : ''}`}>{unread > 9 ? '9+' : unread}</span>}
              {n.to === '/tableau' && myOpen > 0 && <span className="badge" aria-label={`${myOpen} tâches pour toi`}>{myOpen}</span>}
            </NavLink>
          ))}
          {platformAdmin && (
            <NavLink to="/admin" title="Admin" className={({ isActive }) => `nav${isActive ? ' active' : ''}`}>
              <Icon name="shield" size={18} />
              <span>Admin</span>
            </NavLink>
          )}
        </div>
        <div className="sidebar-foot">
          <ProfileMenu />
        </div>
      </nav>

      <main className="main">
        <header className="topbar">
          <div className="topbar-mobile">
            <span className="topbar-logo" aria-hidden="true"><LogoMark size={28} /></span>
            <ProjectSwitcher onNew={setCreating} compact />
          </div>
          <MembersStack />
          <button className="icon-btn topbar-search" aria-label="Rechercher" onClick={openSearch}><Icon name="search" size={20} /></button>
          <DockToggle unread={unread} />
          <NotificationBell />
          <div className="topbar-mobile">
            <ProfileMenu compact />
          </div>
        </header>
        {DEMO_SESSION ? (
          <div className="demo-banner" role="status">
            <span><strong>Mode démo</strong><span className="demo-long"> · une équipe d'exemple</span>, rien n'est envoyé.</span>
            <button className="btn small" onClick={leaveDemo}>Créer mon compte</button>
          </div>
        ) : backend.mode === 'demo' && (
          <div className="muted" style={{ fontSize: 13, background: 'var(--subtle)', borderRadius: 12, padding: '8px 12px' }}>
            Mode démo : les données restent dans ce navigateur. Ouvre un deuxième onglet pour voir le temps réel.
          </div>
        )}
        {!DEMO_SESSION && backend.mode !== 'demo' && <OfflineBar />}
        <Outlet />
      </main>
      <Dock />
      <CommandPalette />
      <CallLayer />

      <nav className="tabbar" aria-label="Navigation" data-tour="nav">
        {TABS.slice(0, 2).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name={n.icon} size={22} />
            {n.label}
          </NavLink>
        ))}
        <button className="tab-search" onClick={openSearch}>
          <Icon name="search" size={22} />
          Chercher
        </button>
        {canWrite && (
          <button className="tab-add" aria-label="Nouvelle tâche" data-tour="new-task" onClick={() => askNewTask()}>
            <span><Icon name="plus" size={24} /></span>
          </button>
        )}
        {TABS.slice(2).map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name={n.icon} size={22} />
            {n.label}
          </NavLink>
        ))}
        <Popover
          label="Plus"
          className="tab-more"
          button={({ open, toggle }) => (
            <button className={`tab-more-btn${NAV.some((n) => n.more && pathname.startsWith(n.to)) ? ' active' : ''}`} aria-expanded={open} onClick={toggle}>
              <Icon name="grid" size={22} />
              Plus
            </button>
          )}
        >
          {(close) => (
            <div className="tab-more-grid">
              {NAV.filter((n) => n.more).map((n) => (
                <NavLink key={n.to} to={n.to} onClick={close} className={({ isActive }) => `tab-more-item${isActive ? ' active' : ''}`}>
                  <span><Icon name={n.icon} size={22} /></span>
                  {n.label}
                </NavLink>
              ))}
              {platformAdmin && (
                <NavLink to="/admin" onClick={close} className={({ isActive }) => `tab-more-item${isActive ? ' active' : ''}`}>
                  <span><Icon name="shield" size={22} /></span>
                  Admin
                </NavLink>
              )}
              <button className="tab-more-item" onClick={() => { close(); setAccount(true) }}>
                <span><Icon name="user" size={22} /></span>
                Mon compte
              </button>
            </div>
          )}
        </Popover>
      </nav>

      {creating && <NewProjectDialog mode={creating} onClose={() => setCreating(null)} />}
      {inviting && workspace && <InviteOrNudge onClose={() => setInviting(false)} />}
      {workspace && <ShareClientHost />}
      {account && <PhoneAccount onClose={() => setAccount(false)} />}
      {workspace && <QuickAdd />}
      {!DEMO_SESSION && <AppTour />}
      <DesktopMenu onNewProject={openNew} />
    </div>
    </BillingProvider>
    </CallProvider>
  )
}
