// LOCAL DEMO MODE (no Supabase configured). Everything stays inside this one browser:
// shares move between tabs with BroadcastChannel + localStorage, alerts are NOT sent.
// The UI labels this mode honestly. Same data shapes as the Supabase backend.
import { formatUssd, handleUssd } from '../../../supabase/functions/_shared/ussd.ts';
import { makeShareCode } from '../crypto.ts';
import { SAMPLE_CENTRES, SAMPLE_SERVICES } from '../sampleData.ts';
import type { AccessEntry, CentreApi, InsightsApi, PublicApi, ShareRow, SurvivorApi } from './types.ts';
import { buildInsights, lastMonths, syntheticRows } from '../../../supabase/functions/_shared/insights.ts';

const SHARES = 'wx-local-shares';
const KEYS = 'wx-local-centre-keys';
type LocalRow = ShareRow & { code_hash: string; log: AccessEntry[] };

const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('wx-local') : null;
const listeners = new Set<(id: string) => void>();
channel?.addEventListener('message', (e: MessageEvent<{ id: string }>) => listeners.forEach((l) => l(e.data.id)));
// Second path between tabs: the storage event fires in every other tab of this origin.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== SHARES) return;
    const ids = new Set([...Object.keys(safeParse(e.oldValue)), ...Object.keys(safeParse(e.newValue))]);
    ids.forEach((id) => listeners.forEach((l) => l(id)));
  });
}
function safeParse(v: string | null): Record<string, unknown> { try { return v ? JSON.parse(v) : {}; } catch { return {}; } }

function readAll(): Record<string, LocalRow> {
  try { return JSON.parse(localStorage.getItem(SHARES) || '{}'); } catch { return {}; }
}
function writeRow(row: LocalRow | null, id: string) {
  const all = readAll();
  if (row) all[id] = row; else delete all[id];
  if (Object.keys(all).length) localStorage.setItem(SHARES, JSON.stringify(all)); else localStorage.removeItem(SHARES);
  channel?.postMessage({ id });
  listeners.forEach((l) => l(id));
}
function update(id: string, f: (r: LocalRow) => LocalRow | null) {
  const r = readAll()[id];
  if (r) writeRow(f(r), id);
}
function publicRow(r: LocalRow | undefined): ShareRow | null {
  if (!r) return null;
  const { id, centre_id, status, ciphertext, iv, wrapped_key, expires_at } = r;
  return { id, centre_id, status, ciphertext, iv, wrapped_key, expires_at };
}
function watch(id: string, cb: (row: ShareRow | null) => void) {
  let last = '';
  const emit = () => { const r = publicRow(readAll()[id]); const k = JSON.stringify(r); if (k !== last) { last = k; cb(r); } };
  const fn = (changed: string) => { if (changed === id) emit(); };
  listeners.add(fn);
  emit();
  const poll = setInterval(emit, 1500); // last resort if both tab messages are missed
  return () => { listeners.delete(fn); clearInterval(poll); };
}
const now = () => new Date().toISOString();
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const publicApi: PublicApi = {
  mode: 'local',
  async listServices(type) { return SAMPLE_SERVICES.filter((s) => s.type === type); },
  async listCentres() { return SAMPLE_CENTRES; },
  async ussd(req) {
    await delay(150);
    return formatUssd(handleUssd(req.text, { makeCode: makeShareCode, makeAppt: () => String(1000 + Math.floor(Math.random() * 9000)) }));
  },
};

export function localSurvivor(): SurvivorApi {
  return {
    ...publicApi,
    async sendAlert(input) {
      console.info(`[local demo] alert NOT sent: trigger=${input.trigger} contacts=${input.contacts.length} subcity=${input.subcity} location=${input.location ? 'yes' : 'no'} name=${input.from ? 'yes' : 'no'} code=${input.code ? 'yes' : 'no'}`);
      await delay(300);
      return { ok: true, simulated: true };
    },
    async askHewan() {
      return { kind: 'offline' }; // no server in local demo mode: Hewan shows her offline message and the vetted chips
    },
    async createShare(s) {
      const id = crypto.randomUUID();
      writeRow({ id, centre_id: s.centre_id, code_hash: s.code_hash, status: 'waiting', ciphertext: s.ciphertext, iv: s.iv, wrapped_key: null, expires_at: s.expires_at, log: [] }, id);
      return { id };
    },
    watchShare: watch,
    async grantShare(id, wrapped) { update(id, (r) => (r.status === 'requested' ? { ...r, status: 'granted', wrapped_key: wrapped, log: [...r.log, { action: 'granted', at: now() }] } : r)); },
    async denyShare(id) { update(id, (r) => ({ ...r, status: 'denied', ciphertext: null, iv: null, wrapped_key: null })); },
    async revokeShare(id) { update(id, (r) => ({ ...r, status: 'revoked', ciphertext: null, iv: null, wrapped_key: null, log: [...r.log, { action: 'revoked', at: now() }] })); },
    async accessLog(id) { return readAll()[id]?.log ?? []; },
    async centrePublicKey(centreId) {
      try { return (JSON.parse(localStorage.getItem(KEYS) || '{}') as Record<string, JsonWebKey>)[centreId] ?? null; } catch { return null; }
    },
    async startCheckin() { return null; }, // local mode: the timer runs on the phone only
    async checkinOk() {},
    async checkinExtend() { return null; },
    async checkinLocation() {}, // local mode: the timer and its location stay on the phone
    async countStory(c) {
      console.info(`[local demo] story count NOT sent: ${c.types.length} type(s), sub-city only`);
      return false;
    },
    async ready() {},
    close() {},
  };
}

export function localCentre(): CentreApi {
  let me: string | null = null;
  return {
    ...publicApi,
    async signIn(_e, _p, sampleCentreId) {
      const c = SAMPLE_CENTRES.find((x) => x.id === sampleCentreId) ?? SAMPLE_CENTRES[0];
      me = c.id;
      return c;
    },
    async signOut() { me = null; },
    async setPublicKey(centreId, jwk) {
      const all = JSON.parse(localStorage.getItem(KEYS) || '{}');
      all[centreId] = jwk;
      localStorage.setItem(KEYS, JSON.stringify(all));
    },
    async requestShare(codeHash) {
      const r = Object.values(readAll()).find((x) => x.code_hash === codeHash && x.centre_id === me && x.status === 'waiting' && new Date(x.expires_at) > new Date());
      if (!r) return null;
      update(r.id, (x) => ({ ...x, status: 'requested', log: [...x.log, { action: 'requested', at: now() }] }));
      return r.id;
    },
    async fetchShare(id) { return publicRow(readAll()[id]); },
    async logOpen(id) { update(id, (r) => ({ ...r, log: [...r.log, { action: 'opened', at: now() }] })); },
    watchShare: watch,
  };
}

/** Local demo partner login. The data is SYNTHETIC, so this only shows the flow; with Supabase it is a real account. */
export const LOCAL_PARTNER = { email: 'partner.demo@example.org', password: 'demo-partner' };
export function localInsights(): InsightsApi {
  let ok = false;
  return {
    mode: 'local',
    async signIn(email, password) {
      await delay(200);
      if (email.trim().toLowerCase() !== LOCAL_PARTNER.email || password !== LOCAL_PARTNER.password) throw new Error('bad login');
      ok = true;
    },
    async load() {
      if (!ok) throw new Error('not signed in');
      const months = lastMonths(6);
      return buildInsights(syntheticRows(months), months);
    },
    async signOut() { ok = false; },
  };
}
