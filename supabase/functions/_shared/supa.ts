// Service-role client + caller identity, for Edge Functions only.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { isAbuseType, isSubcity, NOT_GIVEN, type AbuseType } from './taxonomy.ts';
import { getProvider, type SmsProvider } from './sms.ts';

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

// ---------- SMS sender for Edge Functions ----------
// The configured provider plus a daily limit across all users, so a public demo can never drain the SIM's
// credit or turn the gateway phone into a spam source. Each real SMS is counted as an `sms_sent` event
// (event name only: no number, no text).
/** Default daily limit: under textbee's free plan (50 a day) and far under what carriers allow a SIM. */
const DEFAULT_DAILY_LIMIT = 40;

export function smsSender(): SmsProvider {
  const provider = getProvider(Deno.env.get('SMS_PROVIDER'), (k) => Deno.env.get(k));
  if (provider.name === 'mock') return provider;
  const set = Number(Deno.env.get('SMS_DAILY_LIMIT'));
  const limit = Number.isInteger(set) && set > 0 ? set : DEFAULT_DAILY_LIMIT;
  return {
    name: provider.name,
    async send(to: string, body: string) {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count, error } = await adminClient().from('events').select('id', { count: 'exact', head: true })
        .eq('event', 'sms_sent').gte('at', since);
      // If the count itself fails, send anyway: a missed alert is worse than one SMS over the limit.
      if (!error && (count ?? 0) >= limit) {
        await logEvent('sms_limit');
        return { ok: false };
      }
      const r = await provider.send(to, body);
      if (r.ok) await logEvent('sms_sent');
      return r;
    },
  };
}
