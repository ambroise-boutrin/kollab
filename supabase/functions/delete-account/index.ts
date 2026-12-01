// Supprime le compte de l'utilisateur connecté, comme le prévoient les CGU.
// Ses groupes ne restent jamais sans admin (voir _shared/delete-user.ts).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4'
import { sendEmail } from '../_shared/email.ts'
import { deleteUser } from '../_shared/delete-user.ts'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  const asUser = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: auth } = await asUser.auth.getUser()
  const uid = auth.user?.id
  if (!uid) return new Response('unauthorized', { status: 401, headers: cors })

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const error = await deleteUser(admin, uid)
  if (error) return new Response(error, { status: 500, headers: cors })
  // Confirmation par email, après coup : le compte n'existe plus, l'email part quand même.
  if (auth.user?.email) {
    const meta = auth.user.user_metadata ?? {}
    await sendEmail({ to: auth.user.email, template: 'account_deleted', data: { name: meta.full_name ?? meta.name ?? '', email: auth.user.email, at: new Date().toISOString() } })
  }
  return new Response('deleted', { status: 200, headers: cors })
})
