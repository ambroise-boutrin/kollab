import type { Offer } from './types'

/**
 * Offre cliquée sur le site (/app/?offre=team_month). On la garde jusqu'à la création du groupe,
 * même à travers l'email d'activation ou la connexion Google : la fenêtre des offres s'ouvre alors
 * toute seule, l'offre déjà cochée.
 */
const KEY = 'kollab-offre'
const OFFERS: Offer[] = ['team_month', 'team_year', 'founder']
const TTL = 3 * 24 * 3600e3

export const OFFER_LABEL: Record<Offer, string> = {
  team_month: 'Équipe · 9,99 € par mois · 30 jours offerts',
  team_year: 'Équipe · 7,99 € par mois, facturé 95,88 € par an · 30 jours offerts',
  founder: 'Fondateur · 3,99 € par mois, facturé 47,88 € par an',
}

/** Lit ?offre= dans l'adresse, la garde, puis la retire de l'adresse. */
export function captureOffer() {
  const q = new URLSearchParams(window.location.search)
  const o = q.get('offre') as Offer | null
  if (!q.has('offre')) return
  if (o && OFFERS.includes(o)) {
    try { localStorage.setItem(KEY, JSON.stringify({ o, at: Date.now() })) } catch { /* stockage bloqué : tant pis */ }
  }
  q.delete('offre')
  window.history.replaceState(null, '', window.location.pathname + (q.size ? `?${q}` : '') + window.location.hash)
}

export function pendingOffer(): Offer | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { o: Offer; at: number } | null
    if (!v || !OFFERS.includes(v.o)) return null
    if (Date.now() - v.at > TTL) { localStorage.removeItem(KEY); return null }
    return v.o
  } catch {
    return null
  }
}

export function clearOffer() {
  try { localStorage.removeItem(KEY) } catch { /* rien */ }
}
