// Service-role client + caller identity, for Edge Functions only.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

declare const Deno: { env: { get(k: string): string | undefined } };

let admin: SupabaseClient | null = null;
export function adminClient(): SupabaseClient {
  return (admin ??= createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } }));
}

/** The caller's user id (anonymous device or centre), or null. */
export async function callerId(req: Request): Promise<string | null> {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await adminClient().auth.getUser(token);
  return error ? null : data.user?.id ?? null;
}

export async function logEvent(event: string, lang?: string | null): Promise<void> {
  if (!/^[a-z_]{1,40}$/.test(event)) return;
  await adminClient().from('events').insert({ event, lang: lang === 'am' || lang === 'om' || lang === 'en' ? lang : null });
}
