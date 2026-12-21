import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { mentionLink, plainText, replyTarget } from '../lib/mention'
import { pushEnabled, pushSupport, syncPush } from '../lib/push'
import { useStore } from '../lib/store'
import type { AppNotification } from '../lib/types'
import { Avatar } from './Avatar'
import { Icon } from './Icon'
import { usePhone } from './Modal'
import { openPlans } from './Plans'
import { Popover } from './Popover'
import { ReplySheet } from './ReplySheet'
import { useToast } from './Toast'

function ago(iso: string) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 1) return 'à l’instant'
  if (min < 60) return `${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} h`
  return `${Math.round(h / 24)} j`
}

/** Ouvre la notification touchée sur le téléphone (appli fermée : ?notif=…, appli ouverte : message du service worker). */
export function usePushOpen() {
  const { notifications, workspace, groups, switchGroup, backend } = useStore()
  const navigate = useNavigate()
  const phone = usePhone()
  const [params, setParams] = useSearchParams()
  const [wanted, setWanted] = useState<string | null>(() => params.get('notif'))

  useEffect(() => {
    if (backend.push) void syncPush(backend.push)
  }, [backend])

  useEffect(() => {
    if (params.has('notif')) {
      setWanted(params.get('notif'))
      params.delete('notif')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const onMsg = (e: MessageEvent) => e.data?.type === 'kollab:open-notification' && setWanted(e.data.id ?? '')
    navigator.serviceWorker.addEventListener('message', onMsg)
    return () => navigator.serviceWorker.removeEventListener('message', onMsg)
  }, [])

  useEffect(() => {
    if (wanted == null) return
    const n = notifications.find((x) => x.id === wanted)
    if (!n) return
    setWanted(null)
    void (async () => {
      if (n.groupId && n.groupId !== workspace?.group.id && groups.some((g) => g.id === n.groupId)) await switchGroup(n.groupId)
      const to = phone ? mentionLink(n) : n.link
      if (to) navigate(to)
    })()
  }, [wanted, notifications, workspace, groups, switchGroup, navigate, phone])
}

/** Cloche avec le nombre de notifications non lues (attribution, mention, invitation, arrivée). */
export function NotificationBell() {
  const { notifications, unread, markAllRead, removeNotification, workspace, groups, switchGroup, backend, user } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  // Téléphone : on répond à une mention d'ici, la liste reste ouverte derrière la fenêtre.
  const phone = usePhone()
  const [reply, setReply] = useState<AppNotification | null>(null)
  const [answered, setAnswered] = useState<string[]>([])
  const field = useRef<HTMLTextAreaElement>(null)
  const readOnly = workspace?.members.find((m) => m.id === (user?.id ?? 'me'))?.role === 'guest'
  const canReply = (n: AppNotification) => phone && !readOnly && !!replyTarget(n) && (!n.groupId || n.groupId === workspace?.group.id)

  async function open(n: AppNotification, close: () => void) {
    close()
    if (n.kind === 'invited') return
    if (n.groupId && n.groupId !== workspace?.group.id && groups.some((g) => g.id === n.groupId)) await switchGroup(n.groupId)
    if (n.kind === 'upgrade') return openPlans()
    const to = phone ? mentionLink(n) : n.link
    if (to) navigate(to)
  }

  async function join(n: AppNotification, close: () => void) {
    try {
      const id = await backend.joinGroup(n.data.code ?? '')
      await removeNotification(n.id)
      close()
      await switchGroup(id)
      navigate('/')
      toast(`Bienvenue dans ${n.title}`)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Invitation invalide')
    }
  }

  // Proposé seulement sur téléphone, tant que ce n'est pas activé.
  const [pushOffer, setPushOffer] = useState(false)
  useEffect(() => {
    if (pushSupport() === 'no' || !window.matchMedia('(pointer: coarse)').matches) return
    void pushEnabled().then((on) => setPushOffer(!on))
  }, [])

  const actor = (n: AppNotification) => workspace?.members.find((m) => m.id === n.actorId)

  return (
    <>
    <Popover
      label="Notifications"
      className="notif-pop"
      hold={!!reply}
      button={({ open: isOpen, toggle }) => (
        <button
          className="icon-btn notif-btn"
          aria-expanded={isOpen}
          aria-label={unread ? `${unread} notification${unread > 1 ? 's' : ''} non lue${unread > 1 ? 's' : ''}` : 'Notifications'}
          onClick={() => {
            toggle()
            // Ouvrir la liste vaut lecture ; on garde le surlignage le temps de la parcourir.
            if (!isOpen && unread) setTimeout(() => void markAllRead(), 1500)
          }}
        >
          <Icon name="bell" size={20} />
          {unread > 0 && <span className="notif-count">{unread > 99 ? '99+' : unread}</span>}
        </button>
      )}
    >
      {(close) => (
        <>
          <p className="pop-title">Notifications</p>
          {notifications.length === 0 && <p className="hint" style={{ padding: '4px 12px 10px' }}>Rien de nouveau.</p>}
          <div className="pop-scroll">
            {notifications.map((n) => (
              <div key={n.id} className={`notif${n.readAt ? '' : ' unread'}`}>
                <button className="notif-main" onClick={() => void open(n, close)}>
                  {actor(n) ? <Avatar member={actor(n)} size={30} /> : <span className="notif-icon"><Icon name={n.kind === 'invited' ? 'group' : n.kind === 'mention' ? 'chat' : n.kind === 'upgrade' ? 'sparkle' : 'board'} size={16} /></span>}
                  <span className="pop-grow">
                    <strong>{n.title}</strong>
                    <span className="muted">{phone ? plainText(n.body) : n.body}</span>
                  </span>
                  <small className="muted">{ago(n.createdAt)}</small>
                </button>
                {n.kind === 'invited' && (
                  <div className="notif-actions">
                    <button className="btn small" onClick={() => void join(n, close)}>Rejoindre</button>
                    <button className="btn small soft" onClick={() => void removeNotification(n.id)}>Refuser</button>
                  </div>
                )}
                {canReply(n) && (answered.includes(n.id) ? (
                  <p className="notif-answered"><Icon name="check" size={16} /> Répondu</p>
                ) : (
                  <button className="notif-reply" aria-label={`Répondre : ${n.title}`} onClick={() => {
                    // Fenêtre et clavier dans le même appui (condition d'iOS pour ouvrir le clavier).
                    flushSync(() => setReply(n))
                    field.current?.focus()
                  }}>Répondre</button>
                ))}
              </div>
            ))}
          </div>
          {pushOffer && backend.push && (
            <button className="notif-push" onClick={() => { close(); navigate('/reglages#notifications') }}>
              <Icon name="bell" size={16} /> Recevoir aussi sur ce téléphone
            </button>
          )}
        </>
      )}
    </Popover>
    {reply && (
      <ReplySheet n={reply} field={field} onClose={() => setReply(null)} onSent={() => { setAnswered((l) => [...l, reply.id]); setReply(null) }} />
    )}
    </>
  )
}
