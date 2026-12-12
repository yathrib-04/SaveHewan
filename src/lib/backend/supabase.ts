// Supabase backend. Her identity is an anonymous Supabase user whose session is kept ONLY
// inside her encrypted vault (custom auth storage), never in plain localStorage.
import { createClient, type SupabaseClient, type SupportedStorage } from '@supabase/supabase-js';
import type { Centre, Service } from '../sampleData.ts';
import type { AccessEntry, CentreApi, Insights, InsightsApi, PublicApi, ShareRow, SurvivorApi } from './types.ts';

const URL_ = import.meta.env.VITE_SUPABASE_URL as string;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const SHARE_COLS = 'id, centre_id, status, ciphertext, iv, wrapped_key, expires_at';

function client(storage: SupportedStorage | undefined, storageKey: string): SupabaseClient {
  return createClient(URL_, ANON, {
    auth: { storage, storageKey, persistSession: !!storage, autoRefreshToken: true, detectSessionInUrl: false },
    global: { headers: { 'x-client': 'wx' } },
  });
}

function must<T>(r: { data: T | null; error: unknown }): T {
  if (r.error) throw r.error;
  return r.data as T;
}

async function invokeFn<T>(sb: SupabaseClient, name: string, body: unknown): Promise<T> {
  const { data, error } = await sb.functions.invoke(name, { body: body as Record<string, unknown> });
  if (error) throw error;
  return data as T;
}

function publicApi(sb: SupabaseClient): PublicApi {
  return {
    mode: 'supabase',
    async listServices(type) {
      try {
        return (must(await sb.from('services').select('id, type, name_am, name_om, name_en, subcity, hours, phone, is_sample').eq('type', type)) ?? []) as Service[];
      } catch (e) {
        // Offline or server down: the pre-cached directory snapshot (public data, no personal details).
        const snap = await fetch('/data/services.json').then((r) => r.json() as Promise<{ services: Service[] }>).catch(() => null);
        if (!snap) throw e;
        return snap.services.filter((x) => x.type === type);
      }
    },
    async listCentres() {
      return (must(await sb.from('centres').select('id, name_am, name_om, name_en, is_sample').order('name_en')) ?? []) as Centre[];
    },
    async ussd(req) {
      // The ussd function only serves the aggregator (shared secret) or a signed-in caller.
      // The public demo page signs in anonymously, in memory only, and the server never sends it SMS.
      const { data: cur } = await sb.auth.getSession();
      if (!cur.session) { const { error: e } = await sb.auth.signInAnonymously(); if (e) throw e; }
      const { data, error } = await sb.functions.invoke('ussd', { body: req });
      if (error) throw error;
      return typeof data === 'string' ? data : await new Response(data as BodyInit).text();
    },
  };
}

function watcher(sb: SupabaseClient) {
  return (id: string, cb: (row: ShareRow | null) => void) => {
    let alive = true;
    const pull = async () => {
      const r = await sb.from('shares').select(SHARE_COLS).eq('id', id).maybeSingle();
      if (alive && !r.error) cb((r.data as ShareRow | null) ?? null);
    };
    const ch = sb.channel('s-' + id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shares', filter: `id=eq.${id}` }, () => { void pull(); })
      .subscribe();
    void pull();
    const poll = setInterval(pull, 6000); // fallback when realtime drops on a slow network
    return () => { alive = false; clearInterval(poll); void sb.removeChannel(ch); };
  };
}

export function supabaseSurvivor(storage: SupportedStorage): SurvivorApi {
  const sb = client(storage, 'wx-s');
  let authed: Promise<void> | null = null;
  const ensure = () => (authed ??= (async () => {
    const { data } = await sb.auth.getSession();
    if (!data.session) { const { error } = await sb.auth.signInAnonymously(); if (error) throw error; }
  })().catch((e) => { authed = null; throw e; }));
  const rpc = async (fn: string, args: Record<string, unknown>) => { await ensure(); must(await sb.rpc(fn, args)); };
  const watch = watcher(sb);
  return {
    ...publicApi(sb),
    async sendAlert(input) { await ensure(); return invokeFn(sb, 'send-alert', input); },
    async askHewan(turns, lang, session) { await ensure(); return invokeFn(sb, 'hewan', { turns, lang, session }); },
    async createShare(s) {
      await ensure();
      const row = must(await sb.from('shares').insert(s).select('id').single()) as unknown;
      return { id: (row as { id: string }).id };
    },
    watchShare(id, cb) { let stop = () => {}; let dead = false; ensure().then(() => { if (!dead) stop = watch(id, cb); }).catch(() => cb(null)); return () => { dead = true; stop(); }; },
    grantShare: (id, wrapped) => rpc('grant_share', { p_id: id, p_wrapped: wrapped }),
    denyShare: (id) => rpc('deny_share', { p_id: id }),
    revokeShare: (id) => rpc('revoke_share', { p_id: id }),
    async accessLog(id) { await ensure(); return (must(await sb.from('access_log').select('action, at').eq('share_id', id).order('at')) ?? []) as AccessEntry[]; },
    async centrePublicKey(centreId) {
      const r = must(await sb.from('centres').select('public_key_jwk').eq('id', centreId).maybeSingle()) as { public_key_jwk: JsonWebKey | null } | null;
      return r?.public_key_jwk ?? null;
    },
    async startCheckin(c) { await ensure(); return invokeFn(sb, 'checkin', { action: 'start', ...c }); },
    async checkinOk(id) { await ensure(); await invokeFn(sb, 'checkin', { action: 'ok', id }); },
    async checkinExtend(id, minutes) { await ensure(); return invokeFn(sb, 'checkin', { action: 'extend', id, minutes }); },
    async checkinLocation(id, location) { await ensure(); await invokeFn(sb, 'checkin', { action: 'location', id, location }); },
    async countStory(c) { await ensure(); const r = await invokeFn<{ counted?: boolean }>(sb, 'count-story', c); return !!r.counted; },
    ready: () => ensure(),
    close() { void sb.auth.stopAutoRefresh(); void sb.removeAllChannels(); },
  };
}

export function supabaseCentre(): CentreApi {
  const sb = client(typeof localStorage !== 'undefined' ? localStorage : undefined, 'centre-auth');
  return {
    ...publicApi(sb),
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const m = must(await sb.from('centre_members').select('centre_id').limit(1).maybeSingle()) as { centre_id: string } | null;
      if (!m) throw new Error('This account is not linked to a centre.');
      return must(await sb.from('centres').select('id, name_am, name_om, name_en, is_sample').eq('id', m.centre_id).single()) as Centre;
    },
    async signOut() { await sb.auth.signOut(); },
    async setPublicKey(centreId, jwk) { must(await sb.from('centres').update({ public_key_jwk: jwk }).eq('id', centreId)); },
    async requestShare(codeHash) { return must(await sb.rpc('request_share', { p_code_hash: codeHash })) as string | null; },
    async fetchShare(id) { return must(await sb.from('shares').select(SHARE_COLS).eq('id', id).maybeSingle()) as ShareRow | null; },
    async logOpen(id) { must(await sb.rpc('log_open', { p_id: id })); },
    watchShare: watcher(sb),
  };
}

/** Partner login for /insights. Session in memory only (not kept after the tab closes). */
export function supabaseInsights(): InsightsApi {
  const sb = client(undefined, 'insights-auth');
  return {
    mode: 'supabase',
    async signIn(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; },
    load: () => invokeFn<Insights>(sb, 'insights', {}),
    async signOut() { await sb.auth.signOut(); },
  };
}

let pub: PublicApi | null = null;
export function supabasePublic(): PublicApi {
  return (pub ??= publicApi(client(undefined, 'wx-p')));
}
