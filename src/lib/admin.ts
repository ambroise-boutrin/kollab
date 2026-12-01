/** Espace admin de Kollab (réservé aux admins de la plateforme, vérifié côté serveur). */
export type PlanId = 'free' | 'team' | 'founder'

export interface AdminOverview {
  users: number
  newUsers: number
  activeUsers: number
  groups: number
  paidGroups: number
  lateGroups: number
  founderUsed: number
  offered: number
}

export interface AdminUser {
  id: string
  email: string | null
  name: string
  color: string
  avatarUrl: string | null
  createdAt: string
  lastSignIn: string | null
  confirmed: boolean
  bannedUntil: string | null
  providers: string[]
  groups: number
  offered: { plan: 'team' | 'founder'; until: string | null } | null
  /** Meilleure offre parmi ses projets : 0 aucun projet, 1 Gratuit, 2 Équipe, 3 Fondateur. */
  bestPlan: number
  isAdmin: boolean
  groupList?: { id: string; name: string; role: 'admin' | 'member' | 'guest'; plan: PlanId; members: number; owner: boolean; deletedAt: string | null }[]
}

export interface AdminGroup {
  id: string
  name: string
  color: string | null
  createdAt: string
  deletedAt: string | null
  owner: { id: string; email: string; name: string } | null
  members: number
  plan: PlanId
  /** D'où vient l'offre : choix de l'admin, abonnement Stripe, offerte au créateur, ou rien. */
  source: 'admin' | 'stripe' | 'offert' | 'free'
  adminPlan: { plan: PlanId; until: string | null } | null
  billing: { plan: PlanId; status: 'active' | 'past_due' | 'canceled'; periodEnd: string | null; graceUntil: string | null; trialEnd: string | null; stripe: boolean } | null
}

export interface AdminLogItem {
  id: number
  action: string
  targetUser: string | null
  targetGroup: string | null
  label: string | null
  details: Record<string, unknown>
  at: string
  by: string | null
}

export type AdminAction =
  | { action: 'reset_password'; userId: string }
  | { action: 'resend_signup'; userId: string }
  | { action: 'set_email'; userId: string; email: string }
  | { action: 'ban'; userId: string; on: boolean }
  | { action: 'delete_user'; userId: string; confirm: string }
  | { action: 'set_offered'; userId: string; plan: 'team' | 'founder' | null; until: string | null }
  | { action: 'set_group_plan'; groupId: string; plan: PlanId | null; until: string | null }
  | { action: 'restore_group'; groupId: string }

export interface AdminApi {
  /** Vrai seulement pour un admin de Kollab (le serveur refuse tout le reste de toute façon). */
  isAdmin(): Promise<boolean>
  overview(): Promise<AdminOverview>
  users(q?: string): Promise<AdminUser[]>
  user(id: string): Promise<AdminUser | null>
  groups(q?: string): Promise<AdminGroup[]>
  journal(): Promise<AdminLogItem[]>
  /** Lance une action ; renvoie le message à afficher. */
  run(a: AdminAction): Promise<string>
}

export const PLAN_LABEL: Record<PlanId, string> = { free: 'Gratuit', team: 'Équipe', founder: 'Fondateur' }

export const ACTION_LABEL: Record<string, string> = {
  reset_password: 'a envoyé un lien de mot de passe à',
  resend_signup: 'a renvoyé l’email d’activation à',
  set_email: 'a changé l’adresse de',
  ban: 'a suspendu',
  unban: 'a réactivé',
  delete_user: 'a supprimé le compte',
  set_offered: 'a changé l’offre offerte de',
  set_group_plan: 'a changé l’offre du projet',
  restore_group: 'a restauré le projet',
}
