import type { AdminApi, AdminGroup, AdminLogItem, AdminUser, PlanId } from './admin'

/** Espace admin dans la démo : caché, sauf avec sessionStorage « kollab-demo-admin » = 1 (captures, essais). */
const H = 3600e3
const ago = (h: number) => new Date(Date.now() - h * H).toISOString()
const PEOPLE: [string, string, string, number, number | null, number][] = [
  // nom, email, couleur, inscrit il y a (h), vu il y a (h), meilleure offre
  ['Léa Martin', 'lea.martin@exemple.fr', '#5546E0', 460, 2, 2],
  ['Hugo Bernard', 'hugo@exemple.fr', '#C2417A', 270, 20, 3],
  ['Inès Dubois', 'ines.d@exemple.fr', '#1F7A8C', 320, 120, 1],
  ['Tom Leroy', 'tom.leroy@exemple.fr', '#2E7D4F', 410, 70, 2],
  ['Sarah Petit', 'sarah@exemple.fr', '#B7791F', 20, null, 0],
  ['Nina Moreau', 'nina.moreau@exemple.fr', '#7A4BD6', 90, 5, 3],
  ['Karim Haddad', 'karim@exemple.fr', '#D9622B', 140, 30, 1],
]
const users: AdminUser[] = PEOPLE.map(([name, email, color, since, seen, best], i) => ({
  id: `u${i}`, email, name, color, avatarUrl: null, createdAt: ago(since), lastSignIn: seen === null ? null : ago(seen),
  confirmed: seen !== null, bannedUntil: null, providers: i % 3 === 0 ? ['email', 'github'] : ['email'],
  groups: best ? 1 + (i % 3) : 0, offered: since > 48 ? { plan: 'founder', until: null } : null, bestPlan: best, isAdmin: false,
}))
const G: [string, number, number, PlanId, AdminGroup['source'], string | null][] = [
  ['Studio Nova', 0, 6, 'team', 'stripe', '#5546E0'],
  ['Agence Pivot', 1, 4, 'founder', 'stripe', '#C2417A'],
  ['Projet Atlas', 2, 3, 'free', 'free', '#1F7A8C'],
  ['Asso Kiwi', 3, 9, 'team', 'stripe', '#2E7D4F'],
  ['Labo Orion', 5, 5, 'founder', 'offert', '#7A4BD6'],
]
const groups: AdminGroup[] = G.map(([name, owner, members, plan, source, color], i) => ({
  id: `g${i}`, name, color, createdAt: ago(400 - i * 60), deletedAt: null,
  owner: { id: users[owner].id, email: users[owner].email!, name: users[owner].name }, members, plan, source, adminPlan: null,
  billing: source === 'stripe' ? { plan, status: name === 'Asso Kiwi' ? 'past_due' : 'active', periodEnd: ago(-500), graceUntil: name === 'Asso Kiwi' ? ago(-120) : null, trialEnd: null, stripe: true } : null,
}))
const journal: AdminLogItem[] = [
  { id: 2, action: 'set_group_plan', targetUser: null, targetGroup: 'g1', label: 'Agence Pivot', details: { plan: 'founder' }, at: ago(22), by: 'Moi' },
  { id: 1, action: 'reset_password', targetUser: 'u3', targetGroup: null, label: 'tom.leroy@exemple.fr', details: {}, at: ago(70), by: 'Moi' },
]

const on = () => { try { return sessionStorage.getItem('kollab-demo-admin') === '1' } catch { return false } }
const match = (q: string, ...xs: (string | null | undefined)[]) => !q || xs.some((x) => x?.toLowerCase().includes(q.toLowerCase()))
const log = (action: string, label: string, details: Record<string, unknown> = {}) =>
  journal.unshift({ id: journal.length + 1, action, targetUser: null, targetGroup: null, label, details, at: new Date().toISOString(), by: 'Moi' })

export const demoAdmin: AdminApi = {
  async isAdmin() { return on() },
  async overview() {
    return { users: 148, newUsers: 23, activeUsers: 61, groups: 37, paidGroups: 12, lateGroups: 1, founderUsed: 9, offered: users.filter((u) => u.offered).length }
  },
  async users(q = '') { return users.filter((u) => match(q, u.name, u.email)) },
  async user(id) {
    const u = users.find((x) => x.id === id)
    if (!u) return null
    return { ...u, groupList: groups.filter((g) => g.owner?.id === id || Number(id.slice(1)) % 2 === Number(g.id.slice(1)) % 2).slice(0, Math.max(u.groups, 0)).map((g) => ({ id: g.id, name: g.name, role: g.owner?.id === id ? 'admin' : 'member', plan: g.plan, members: g.members, owner: g.owner?.id === id, deletedAt: null })) }
  },
  async groups(q = '') { return groups.filter((g) => match(q, g.name, g.owner?.email)) },
  async journal() { return journal },
  async run(a) {
    if (!on()) throw new Error('Réservé aux admins de Kollab.')
    const u = 'userId' in a ? users.find((x) => x.id === a.userId) : undefined
    const g = 'groupId' in a ? groups.find((x) => x.id === a.groupId) : undefined
    switch (a.action) {
      case 'reset_password': log(a.action, u!.email!); return `Lien envoyé à ${u!.email}`
      case 'resend_signup': log(a.action, u!.email!); return `Email d’activation renvoyé à ${u!.email}`
      case 'set_email': log(a.action, a.email); u!.email = a.email; return `Adresse changée : ${a.email}`
      case 'ban': u!.bannedUntil = a.on ? ago(-876000) : null; log(a.on ? 'ban' : 'unban', u!.email!); return a.on ? 'Compte suspendu' : 'Compte réactivé'
      case 'delete_user':
        if (a.confirm.trim().toLowerCase() !== u!.email) throw new Error('Retape son email exact pour confirmer.')
        users.splice(users.indexOf(u!), 1); log(a.action, a.confirm); return 'Compte supprimé'
      case 'set_offered': u!.offered = a.plan ? { plan: a.plan, until: a.until } : null; log(a.action, u!.email!, { plan: a.plan }); return a.plan ? 'Offre offerte enregistrée' : 'Offre offerte retirée'
      case 'set_group_plan':
        g!.adminPlan = a.plan ? { plan: a.plan, until: a.until } : null
        g!.plan = a.plan ?? g!.billing?.plan ?? 'free'; g!.source = a.plan ? 'admin' : g!.billing ? 'stripe' : 'free'
        log(a.action, g!.name, { plan: a.plan }); return a.plan ? 'Offre du projet changée' : 'Offre rendue à l’abonnement'
      case 'restore_group': g!.deletedAt = null; log(a.action, g!.name); return 'Projet restauré'
    }
  },
}
