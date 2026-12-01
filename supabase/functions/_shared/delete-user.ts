// Supprime un compte : ses groupes ne restent jamais sans admin (un autre membre est promu),
// un groupe vide est supprimé, sa photo est effacée. Utilisé par delete-account et par l'espace admin.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2.45.4'

export async function deleteUser(admin: SupabaseClient, uid: string): Promise<string | null> {
  const { data: memberships } = await admin.from('group_members').select('group_id, role').eq('user_id', uid)
  for (const m of memberships ?? []) {
    const { data: others } = await admin
      .from('group_members')
      .select('user_id, role')
      .eq('group_id', m.group_id)
      .neq('user_id', uid)
      .order('joined_at')
    if (!others?.length) {
      await admin.from('groups').delete().eq('id', m.group_id)
    } else if (m.role === 'admin' && !others.some((o) => o.role === 'admin')) {
      const next = others.find((o) => o.role === 'member') ?? others[0]
      await admin.from('group_members').update({ role: 'admin' }).eq('group_id', m.group_id).eq('user_id', next.user_id)
    }
  }

  const { data: files } = await admin.storage.from('avatars').list(uid)
  if (files?.length) await admin.storage.from('avatars').remove(files.map((f) => `${uid}/${f.name}`))

  const { error } = await admin.auth.admin.deleteUser(uid)
  return error ? error.message : null
}
