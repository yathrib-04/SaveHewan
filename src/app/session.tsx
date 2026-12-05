import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { SupportedStorage } from '@supabase/supabase-js';
import { importPublicJwk, importRawKey, wrapForCentre } from '../lib/crypto.ts';
import { makeSurvivorApi, type Contact, type ShareStatus, type SurvivorApi } from '../lib/backend/index.ts';
import type { Unlocked } from '../lib/db.ts';
import { Vault } from '../lib/db.ts';
import { useLang, type Lang } from '../lib/i18n/index.ts';

export interface People { contacts: Contact[]; area: string; precise: boolean }
export interface VoiceNote { sec: number; mime: string; data: string }
/** place: "Where did it happen?" (added later: stories saved before have none). */
/** counted: she opted in once to the anonymous counts (sub-city + types only), so it is never counted twice. */
export interface Story { types: string[]; when: string | null; place?: string | null; area: string; words: string; voice: VoiceNote | null; savedAt: number; counted?: boolean }
export interface ProofItem { kind: 'photo' | 'note'; title: string; hash: string; at: number; mime?: string; data?: string }
/** names = centre name as [en, am, om] */
export interface ShareRecord { id: string; code: string; centreId: string; names: [string, string, string]; key: string; expiresAt: string; status: ShareStatus }
export interface CheckinRecord { id: string | null; dueAt: number; demo: boolean; startedAt: number }
interface DuressCopy { contacts: Contact[]; area: string; lang: Lang }

const EMPTY_PEOPLE: People = { contacts: [], area: 'Lideta', precise: false };

export interface Session {
  profile: 'a' | 'b';
  api: SurvivorApi;
  ready: boolean;
  people: People;
  savePeople: (p: People) => Promise<void>;
  story: Story | null;
  saveStory: (s: Story) => Promise<void>;
  proofs: { id: number; value: ProofItem }[];
  addProof: (p: ProofItem) => Promise<void>;
  shares: ShareRecord[];
  saveShares: (s: ShareRecord[]) => Promise<void>;
  checkin: CheckinRecord | null;
  saveCheckin: (c: CheckinRecord | null) => Promise<void>;
  /** Share waiting for her yes/no, if any. */
  consentFor: ShareRecord | null;
  /** Her answer to a centre's request. Wraps the share key for the centre only on yes. */
  respondConsent: (rec: ShareRecord, yes: boolean) => Promise<void>;
  hewanSession: string;
  /** Decoy profile only: what happened to the silent alert. Shown only in ?demo=1 mode. */
  decoyAlert: DecoyAlert;
}
export type DecoyAlert = 'pending' | 'sent' | 'none' | 'failed' | null;

const Ctx = createContext<Session | null>(null);
export function useSession(): Session {
  const s = useContext(Ctx);
  if (!s) throw new Error('No session');
  return s;
}

/** Supabase auth storage that lives in memory and is persisted only inside the encrypted vault. */
function vaultAuthStorage(vault: Vault, initial: Record<string, string>): SupportedStorage {
  const map = new Map(Object.entries(initial));
  let t: ReturnType<typeof setTimeout> | undefined;
  const persist = () => { clearTimeout(t); t = setTimeout(() => { void vault.setOne('auth', Object.fromEntries(map)); }, 200); };
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); persist(); },
    removeItem: (k) => { map.delete(k); persist(); },
  };
}

export function SessionProvider({ unlocked, children }: { unlocked: Unlocked; children: ReactNode }) {
  const { lang } = useLang();
  const vault = useMemo(() => new Vault(unlocked), [unlocked]);
  const [api, setApi] = useState<SurvivorApi | null>(null);
  const [people, setPeople] = useState<People>(EMPTY_PEOPLE);
  const [story, setStory] = useState<Story | null>(null);
  const [proofs, setProofs] = useState<{ id: number; value: ProofItem }[]>([]);
  const [shares, setShares] = useState<ShareRecord[]>([]);
  const [checkin, setCheckin] = useState<CheckinRecord | null>(null);
  const [ready, setReady] = useState(false);
  const [decoyAlert, setDecoyAlert] = useState<DecoyAlert>(unlocked.profile === 'b' ? 'pending' : null);
  const hewanSession = useMemo(() => crypto.randomUUID(), []);
  const sharesRef = useRef<ShareRecord[]>([]);
  sharesRef.current = shares;

  // Load and decrypt this profile's data once.
  useEffect(() => {
    let dead = false;
    let made: SurvivorApi | null = null;
    (async () => {
      const auth = (await vault.getOne<Record<string, string>>('auth')) ?? {};
      const a = makeSurvivorApi(vaultAuthStorage(vault, auth));
      made = a;
      const [p, s, pr, sh, ci] = await Promise.all([
        vault.getOne<People>('people'), vault.getOne<Story>('story'), vault.list<ProofItem>('proof'),
        vault.getOne<ShareRecord[]>('shares'), vault.getOne<CheckinRecord>('checkin'),
      ]);
      if (dead) return;
      setApi(a); setPeople(p ?? EMPTY_PEOPLE); setStory(s); setProofs(pr); setShares(sh ?? []); setCheckin(ci); setReady(true);
      // Decoy code: open an empty profile and silently alert her real trusted people.
      // Nothing on screen changes. Proof for judges goes to the console, and to a note only with ?demo=1.
      if (vault.profile === 'b') {
        const copy = await vault.getDuressCopy<DuressCopy>();
        if (!copy?.contacts.length) {
          console.info('[demo] decoy: no trusted people saved in the real profile, so no alert to send');
          if (!dead) setDecoyAlert('none');
          return;
        }
        const r = await a.sendAlert({ contacts: copy.contacts, subcity: copy.area, lang: copy.lang, trigger: 'decoy' }).catch(() => null);
        console.info(r?.ok ? `[demo] decoy: silent alert sent${r.simulated ? ' (simulated: no SMS provider)' : ''}` : '[demo] decoy: silent alert failed');
        if (!dead) setDecoyAlert(r?.ok ? 'sent' : 'failed');
      }
    })().catch((e) => console.error('unlock load failed', e));
    // On lock / Quick exit the provider unmounts: realtime and token refresh stop, and the
    // decrypted state above is dropped with it (the Gate also drops the key itself).
    return () => { dead = true; made?.close(); };
  }, [vault]);

  const savePeople = useCallback(async (p: People) => {
    setPeople(p);
    await vault.setOne('people', p);
    await vault.setDuressCopy({ contacts: p.contacts, area: p.area, lang } satisfies DuressCopy);
  }, [vault, lang]);

  const saveStory = useCallback(async (s: Story) => { setStory(s); await vault.setOne('story', s); }, [vault]);
  const addProof = useCallback(async (p: ProofItem) => {
    const id = await vault.add('proof', p);
    setProofs((x) => [...x, { id, value: p }]);
  }, [vault]);
  const saveShares = useCallback(async (s: ShareRecord[]) => { setShares(s); await vault.setOne('shares', s); }, [vault]);
  const saveCheckin = useCallback(async (c: CheckinRecord | null) => {
    setCheckin(c);
    if (c) await vault.setOne('checkin', c); else await vault.clear('checkin');
  }, [vault]);

  // Watch open shares so the consent sheet appears on any screen.
  const openIds = shares.filter((s) => s.status === 'waiting' || s.status === 'requested' || s.status === 'granted').map((s) => s.id).join(',');
  useEffect(() => {
    if (!api || !openIds) return;
    const stops = openIds.split(',').map((id) => api.watchShare(id, (row) => {
      const cur = sharesRef.current;
      const rec = cur.find((s) => s.id === id);
      if (!rec) return;
      const expired = new Date(rec.expiresAt).getTime() < Date.now();
      const status: ShareStatus = row ? row.status : (expired ? 'revoked' : rec.status);
      if (status !== rec.status) void saveShares(cur.map((s) => (s.id === id ? { ...s, status } : s)));
    }));
    return () => stops.forEach((f) => f());
  }, [api, openIds, saveShares]);

  const consentFor = shares.find((s) => s.status === 'requested') ?? null;

  const respondConsent = useCallback(async (rec: ShareRecord, yes: boolean) => {
    if (!api) return;
    if (yes) {
      const jwk = await api.centrePublicKey(rec.centreId);
      if (!jwk) throw new Error('centre key missing');
      const wrapped = await wrapForCentre(await importRawKey(rec.key), await importPublicJwk(jwk));
      await api.grantShare(rec.id, wrapped);
    } else {
      await api.denyShare(rec.id);
    }
    await saveShares(sharesRef.current.map((x) => (x.id === rec.id ? { ...x, status: yes ? 'granted' : 'denied' } : x)));
  }, [api, saveShares]);

  if (!api) return null;
  const value: Session = {
    profile: vault.profile, api, ready, people, savePeople, story, saveStory, proofs, addProof,
    shares, saveShares, checkin, saveCheckin, consentFor, respondConsent, hewanSession, decoyAlert,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
