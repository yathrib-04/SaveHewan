// Service-role client + caller identity, for Edge Functions only.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { isAbuseType, isSubcity, NOT_GIVEN, type AbuseType } from './taxonomy.ts';

declare const Deno: { env: { get(k: string): string | undefined } };

/**
 * The server key: the new secret key (SUPABASE_SECRET_KEYS, a JSON dictionary keyed by name) when the
 * project has one, otherwise the legacy service_role key. New projects have no legacy keys.
 */
function serverKey(): string {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
    if (keys.default) return keys.default;
  } catch { /* fall through to the legacy key */ }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
}

let admin: SupabaseClient | null = null;
export function adminClient(): SupabaseClient {
  return (admin ??= createClient(Deno.env.get('SUPABASE_URL')!, serverKey(), { auth: { persistSession: false } }));
}

/** The caller's user id (anonymous device or centre), or null. */
export async function callerId(req: Request): Promise<string | null> {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await adminClient().auth.getUser(token);
  return error ? null : data.user?.id ?? null;
}

/**
 * Count an event. `count` (sub-city + abuse type) feeds the anonymous monthly insights: a database
 * trigger adds it to insight_counts and then blanks both fields, so the stored event row never keeps them.
 */
export async function logEvent(event: string, lang?: string | null, count?: { subcity?: string | null; abuse_type: AbuseType }): Promise<void> {
  if (!/^[a-z_]{1,40}$/.test(event)) return;
  await adminClient().from('events').insert({
    event, lang: lang === 'am' || lang === 'om' || lang === 'en' ? lang : null,
    ...(count && isAbuseType(count.abuse_type) ? { abuse_type: count.abuse_type, subcity: isSubcity(count.subcity) ? count.subcity : NOT_GIVEN } : {}),
  });
}
