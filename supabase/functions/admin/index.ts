// Espace admin de Kollab : actions sur les comptes et les offres.
// Réservé aux comptes de la table platform_admins ; chaque action est notée dans admin_log.
// Les lectures passent par les fonctions SQL admin_* (elles aussi réservées).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4'
import { appUrl, sendEmail } from '../_shared/email.ts'
import { deleteUser } from '../_shared/delete-user.ts'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const fail = (error: string, status = 400) => json({ error }, status)

const PLANS = ['free', 'team', 'founder']
const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v)
const isDate = (v: unknown) => v === null || (typeof v === 'string' && !Number.isNaN(Date.parse(v)))
// Suspendre : l'API demande une durée ; 100 ans tient lieu de « jusqu'à nouvel ordre ».
const BAN_FOREVER = '876000h'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  const url = Deno.env.get('SUPABASE_URL')!
  const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: auth } = await asUser.auth.getUser()
  const me = auth.user
  if (!me) return fail('Connecte-toi d’abord.', 401)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: allowed } = await admin.from('platform_admins').select('user_id').eq('user_id', me.id).maybeSingle()
  if (!allowed) return fail('Réservé aux admins de Kollab.', 403)

  const body = await req.json().catch(() => ({}))
  const { action } = body as { action?: string }

  const log = (act: string, t: { user?: string; group?: string; label?: string; details?: Record<string, unknown> }) =>
    admin.from('admin_log').insert({
      admin_id: me.id, action: act, target_user: t.user ?? null, target_group: t.group ?? null,
      target_label: t.label ?? null, details: t.details ?? {},
    })

  // Actions sur un compte -----------------------------------------------------
  if (['reset_password', 'resend_signup', 'set_email', 'ban', 'delete_user', 'set_offered'].includes(action ?? '')) {
    const { userId } = body as { userId?: string }
    if (!isUuid(userId)) return fail('Compte manquant.')
    const { data: got, error: getErr } = await admin.auth.admin.getUserById(userId)
    const target = got?.user
    if (getErr || !target) return fail('Ce compte n’existe plus.', 404)
    const email = target.email ?? ''
    const meta = target.user_metadata ?? {}
    const name = meta.full_name ?? meta.name ?? meta.user_name ?? ''
    const self = userId === me.id

    switch (action) {
      case 'reset_password': {
        if (!email) return fail('Ce compte n’a pas d’email.')
        // Passe par le hook d'envoi d'emails : même email que « Mot de passe oublié ».
        const { error } = await asUser.auth.resetPasswordForEmail(email, { redirectTo: `${appUrl()}?nouveau-mot-de-passe=1` })
        if (error) return fail(error.message, 500)
        await log(action, { user: userId, label: email })
        return json({ ok: true, message: `Lien envoyé à ${email}` })
      }
      case 'resend_signup': {
        if (target.email_confirmed_at) return fail('Ce compte est déjà activé.')
        const { error } = await asUser.auth.resend({ type: 'signup', email, options: { emailRedirectTo: appUrl() } })
        if (error) return fail(error.message, 500)
        await log(action, { user: userId, label: email })
        return json({ ok: true, message: `Email d’activation renvoyé à ${email}` })
      }
      case 'set_email': {
        const next = String((body as { email?: string }).email ?? '').trim().toLowerCase()
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) return fail('Cette adresse n’est pas valide.')
        if (next === email.toLowerCase()) return fail('C’est déjà son adresse.')
        const { error } = await admin.auth.admin.updateUserById(userId, { email: next, email_confirm: true })
        if (error) return fail(error.message.includes('already') ? 'Un autre compte utilise déjà cette adresse.' : error.message, 400)
        // Les deux adresses sont prévenues.
        const data = { name, oldEmail: email, newEmail: next }
        if (email) await sendEmail({ to: email, template: 'email_changed', data })
        await sendEmail({ to: next, template: 'email_changed', data })
        await log(action, { user: userId, label: next, details: { from: email, to: next } })
        return json({ ok: true, message: `Adresse changée : ${next}` })
      }
      case 'ban': {
        const on = !!(body as { on?: boolean }).on
        if (self && on) return fail('Tu ne peux pas suspendre ton propre compte.')
        const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: on ? BAN_FOREVER : 'none' })
        if (error) return fail(error.message, 500)
        await log(on ? 'ban' : 'unban', { user: userId, label: email })
        return json({ ok: true, message: on ? 'Compte suspendu' : 'Compte réactivé' })
      }
      case 'delete_user': {
        if (self) return fail('Supprime ton propre compte depuis tes réglages.')
        const confirm = String((body as { confirm?: string }).confirm ?? '').trim().toLowerCase()
        if (!email || confirm !== email.toLowerCase()) return fail('Retape son email exact pour confirmer.')
        const err = await deleteUser(admin, userId)
        if (err) return fail(err, 500)
        await log(action, { user: userId, label: email })
        return json({ ok: true, message: 'Compte supprimé' })
      }
      case 'set_offered': {
        const { plan, until } = body as { plan?: string | null; until?: string | null }
        if (plan !== null && plan !== 'team' && plan !== 'founder') return fail('Offre inconnue.')
        if (!isDate(until ?? null)) return fail('Date invalide.')
        const { error } = plan === null
          ? await admin.from('plan_offert').delete().eq('user_id', userId)
          : await admin.from('plan_offert').upsert({ user_id: userId, plan, jusqu_au: until ?? null })
        if (error) return fail(error.message, 500)
        await log(action, { user: userId, label: email, details: { plan, until: until ?? null } })
        return json({ ok: true, message: plan ? 'Offre offerte enregistrée' : 'Offre offerte retirée' })
      }
    }
  }

  // Actions sur un groupe -----------------------------------------------------
  if (action === 'set_group_plan' || action === 'restore_group') {
    const { groupId } = body as { groupId?: string }
    if (!isUuid(groupId)) return fail('Projet manquant.')
    const { data: group } = await admin.from('groups').select('id, name, deleted_at').eq('id', groupId).maybeSingle()
    if (!group) return fail('Ce projet n’existe plus.', 404)

    if (action === 'restore_group') {
      if (!group.deleted_at) return fail('Ce projet n’est pas supprimé.')
      const { error } = await admin.from('groups').update({ deleted_at: null, deleted_by: null }).eq('id', groupId)
      if (error) return fail(error.message, 500)
      await log(action, { group: groupId, label: group.name })
      return json({ ok: true, message: 'Projet restauré' })
    }

    // plan null = on rend la main à Stripe / à l'offre offerte.
    const { plan, until } = body as { plan?: string | null; until?: string | null }
    if (plan !== null && !PLANS.includes(plan ?? '')) return fail('Offre inconnue.')
    if (!isDate(until ?? null)) return fail('Date invalide.')
    const { error } = plan === null
      ? await admin.from('group_admin_plan').delete().eq('group_id', groupId)
      : await admin.from('group_admin_plan').upsert({ group_id: groupId, plan, until: until ?? null, set_by: me.id, set_at: new Date().toISOString() })
    if (error) return fail(error.message, 500)
    await log(action, { group: groupId, label: group.name, details: { plan, until: until ?? null } })
    return json({ ok: true, message: plan ? 'Offre du projet changée' : 'Offre rendue à l’abonnement' })
  }

  return fail('Action inconnue.')
})
