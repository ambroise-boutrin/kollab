import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { findMention, mentionKey, plainText, replyTarget } from '../lib/mention'
import { useStore } from '../lib/store'
import type { AppNotification } from '../lib/types'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { useToast } from './Toast'

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Le texte cite déjà la personne, par son nom complet ou son prénom (la règle de la base pour prévenir). */
const cites = (text: string, name: string) => new RegExp(`@(?:${escapeRe(name)}|${escapeRe(name.split(/\s+/)[0])})(?![\\p{L}\\d])`, 'iu').test(text)

/** Téléphone : répondre à une mention sans quitter les notifications. La réponse part dans le salon, ou sous la tâche. */
export function ReplySheet({ n, field, onClose, onSent }: { n: AppNotification; field: RefObject<HTMLTextAreaElement | null>; onClose: () => void; onSent: () => void }) {
  const { workspace, backend } = useStore()
  const toast = useToast()
  const [text, setText] = useState('')
  const [quote, setQuote] = useState(n.body)
  const [busy, setBusy] = useState(false)
  const sent = useRef(false)
  const target = replyTarget(n)
  const person = workspace?.members.find((m) => m.id === n.actorId)
  const first = person?.name.split(/\s+/)[0]
  const place = target?.kind === 'chat'
    ? `dans #${workspace?.channels.find((c) => c.id === target.id)?.name ?? 'chat'}`
    : `sur « ${workspace?.tasks.find((t) => t.id === target?.id)?.title ?? 'la tâche'} »`

  // La notification coupe à 140 caractères : on va chercher la suite avant de répondre à côté.
  useEffect(() => {
    if (!target || n.body.length < 140) return
    let alive = true
    const list = target.kind === 'chat' ? backend.listMessages(target.id) : backend.listComments(target.id)
    void Promise.resolve<{ authorId: string; createdAt: string; body: string }[]>(list)
      .then((l) => { const m = findMention(l, mentionKey(n)); if (alive && m) setQuote(m.body) })
      .catch(() => undefined)
    return () => { alive = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Le champ grandit avec la réponse.
  useEffect(() => {
    const el = field.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [text, field])

  async function send(e?: FormEvent) {
    e?.preventDefault()
    const body = text.trim()
    if (!body || !target || sent.current) return
    sent.current = true
    setBusy(true)
    // Sans @, la personne ne serait pas prévenue de la réponse.
    const full = person && !cites(body, person.name) ? `@${person.name} ${body}` : body
    try {
      const { id } = target.kind === 'chat' ? await backend.sendMessage(target.id, full) : await backend.addComment(target.id, full)
      onSent()
      toast(id.startsWith('local-') ? 'Réponse gardée, elle part au retour du réseau' : `Réponse envoyée ${place}`)
    } catch (err) {
      sent.current = false
      setBusy(false)
      toast(err instanceof Error ? err.message : 'Envoi impossible')
    }
  }

  return (
    <Modal title={first ? `Répondre à ${first}` : 'Répondre'} onClose={onClose}>
      <form className="qr" onSubmit={send}>
        <blockquote className="qr-quote">{plainText(quote)}</blockquote>
        <div className="qr-line">
          <textarea
            ref={field}
            className="input"
            rows={1}
            maxLength={4000}
            enterKeyHint="send"
            placeholder="Ta réponse"
            aria-label="Ta réponse"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send() } }}
          />
          <button className="qr-send" aria-label="Envoyer" disabled={busy || !text.trim()}><Icon name="send" size={20} /></button>
        </div>
        <p className="qr-where">{place[0].toUpperCase() + place.slice(1)}.{first ? ` ${first} reçoit une notification.` : ''}</p>
      </form>
    </Modal>
  )
}
