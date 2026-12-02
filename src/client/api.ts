const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** Appel d'une fonction publique, avec la clé anonyme : le client n'a pas de compte. */
export async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T | null> {
  if (!URL_ || !KEY) return null
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  if (!r.ok) throw new Error(String(r.status))
  return (await r.json()) as T | null
}
