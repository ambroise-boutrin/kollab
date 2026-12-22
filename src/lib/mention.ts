import type { AppNotification } from './types'

/** Texte d'un message sans le code des tâches citées : « [#Titre](tache:…) » devient « #Titre », même coupé au milieu. */
export const plainText = (s: string) =>
  s.replace(/\[(#[^\]]*)\]\([^)]*\)?/g, '$1').replace(/\[(#[^\]]*)$/, '$1').replace(/\s+/g, ' ').trim()

/** Où répondre à une mention : dans un salon, ou sous une tâche. */
export function replyTarget(n: AppNotification): { kind: 'chat' | 'task'; id: string } | null {
  if (n.kind !== 'mention' || !n.link) return null
  const p = new URLSearchParams(n.link.split('?')[1] ?? '')
  const salon = p.get('salon')
  const tache = p.get('tache')
  return salon ? { kind: 'chat', id: salon } : tache ? { kind: 'task', id: tache } : null
}

/** Repère du message qui mentionne : la notification ne garde que son auteur et son heure. */
export const mentionKey = (n: AppNotification) => `${n.actorId ?? ''}~${n.createdAt}`

/** Adresse d'une mention jusqu'au message lui-même, pas seulement jusqu'au salon ou à la tâche. */
export const mentionLink = (n: AppNotification) => (replyTarget(n) ? `${n.link}&mention=${encodeURIComponent(mentionKey(n))}` : n.link)

/** Retrouve le message (ou le commentaire) d'un repère : même auteur, à la même heure. */
export function findMention<T extends { authorId: string; createdAt: string }>(list: T[], key: string | null): T | undefined {
  if (!key) return undefined
  const cut = key.indexOf('~')
  const author = key.slice(0, cut)
  const at = Date.parse(key.slice(cut + 1))
  const gap = (m: T) => Math.abs(Date.parse(m.createdAt) - at)
  const near = list.filter((m) => m.authorId === author).sort((a, b) => gap(a) - gap(b))[0]
  return near && gap(near) < 60_000 ? near : undefined
}
