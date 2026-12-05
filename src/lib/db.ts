// On-device storage (IndexedDB via Dexie). The database name is neutral on purpose.
// Everything sensitive is AES-GCM encrypted BEFORE it is written; only ciphertext is stored.
import Dexie, { type Table } from 'dexie';
import {
  b64, decryptBytes, decryptJson, deriveFromCode, encryptBytes, encryptJson, PBKDF2_ITERATIONS, randomBytes, safeEqual, unb64, type Box,
} from './crypto.ts';

export type Profile = 'a' | 'b'; // a = her real profile, b = decoy profile
export type Kind = 'story' | 'proof' | 'people' | 'auth' | 'shares' | 'checkin' | 'note';

export interface VaultRow extends Box { id?: number; kind: Kind; at: number }
interface DuressRow extends Box { id?: number; at: number }
interface KV { k: string; v: unknown }

export interface SetupRecord {
  iter: number;
  saltA: string; verA: string;
  saltB?: string; verB?: string;
  /** The duress key (raw, base64) encrypted under key A and key B, so the decoy can alert her trusted people. */
  dkA?: Box; dkB?: Box;
}

/**
 * Separate object stores, one per profile, each encrypted with its own key:
 *   c1 = real profile, c2 = decoy profile, c3 = her trusted people under the duress key.
 * A Vault only ever holds a handle to its own store, so the decoy cannot read, change or
 * delete real rows (it could not decrypt them anyway). Names are neutral on purpose:
 * someone looking in the browser's storage tools sees "wx-cache" with c1, c2, c3.
 */
class WxDB extends Dexie {
  kv!: Table<KV, string>;
  c1!: Table<VaultRow, number>;
  c2!: Table<VaultRow, number>;
  c3!: Table<DuressRow, number>;
  constructor() {
    super('wx-cache');
    this.version(1).stores({ kv: 'k', vault: '++id, [profile+kind]' });
    // v2: move rows from the shared v1 table into one store per profile.
    this.version(2).stores({ kv: 'k', vault: '++id, [profile+kind]', c1: '++id, kind', c2: '++id, kind', c3: '++id' }).upgrade(async (tx) => {
      const rows = await tx.table('vault').toArray() as (VaultRow & { profile: string })[];
      for (const r of rows) {
        const row = { kind: r.kind, iv: r.iv, ct: r.ct, at: r.at };
        if (r.profile === 'a') await tx.table('c1').add(row);
        else if (r.profile === 'b') await tx.table('c2').add(row);
        else if (r.profile === 'x') await tx.table('c3').add({ iv: r.iv, ct: r.ct, at: r.at });
      }
    });
    this.version(3).stores({ vault: null });
  }
}

export let db = new WxDB();

export async function getKV<T>(k: string): Promise<T | undefined> {
  return (await db.kv.get(k))?.v as T | undefined;
}
export async function setKV(k: string, v: unknown): Promise<void> {
  await db.kv.put({ k, v });
}

export async function hasSetup(): Promise<boolean> {
  return !!(await getKV<SetupRecord>('setup'));
}

async function importAes(raw: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

/** First-time setup. Stores only salts, verifiers and the wrapped duress key. Never the code. */
export async function createSetup(code: string, decoy?: string): Promise<void> {
  const saltA = randomBytes(16);
  const a = await deriveFromCode(code, saltA);
  const rec: SetupRecord = { iter: PBKDF2_ITERATIONS, saltA: b64(saltA), verA: a.verifier };
  if (decoy) {
    const saltB = randomBytes(16);
    const b = await deriveFromCode(decoy, saltB);
    const dk = randomBytes(32);
    rec.saltB = b64(saltB); rec.verB = b.verifier;
    rec.dkA = await encryptBytes(a.key, dk);
    rec.dkB = await encryptBytes(b.key, dk);
    dk.fill(0);
  }
  await setKV('setup', rec);
}

export interface Unlocked { profile: Profile; key: CryptoKey; duressKey: CryptoKey | null }

/**
 * Tries the code against both profiles. Always runs both derivations so timing does not
 * reveal whether a decoy exists. Returns null for anything else (it is then a city search).
 */
export async function tryUnlock(code: string): Promise<Unlocked | null> {
  if (!/^\d{4,8}$/.test(code)) return null;
  const rec = await getKV<SetupRecord>('setup');
  if (!rec) return null;
  const [a, b] = await Promise.all([
    deriveFromCode(code, unb64(rec.saltA), rec.iter),
    deriveFromCode(code, unb64(rec.saltB ?? rec.saltA), rec.iter),
  ]);
  let hit: { profile: Profile; key: CryptoKey; dk?: Box } | null = null;
  if (safeEqual(a.verifier, rec.verA)) hit = { profile: 'a', key: a.key, dk: rec.dkA };
  else if (rec.verB && safeEqual(b.verifier, rec.verB)) hit = { profile: 'b', key: b.key, dk: rec.dkB };
  if (!hit) return null;
  const duressKey = hit.dk ? await importAes(await decryptBytes(hit.key, hit.dk)) : null;
  return { profile: hit.profile, key: hit.key, duressKey };
}

/** "Forgot code": erase everything. Cannot be undone. */
export async function eraseEverything(): Promise<void> {
  db.close();
  await Dexie.delete('wx-cache');
  await Dexie.delete('wx-centre').catch(() => undefined);
  try {
    Object.keys(localStorage).filter((k) => k.startsWith('wx-')).forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  } catch { /* storage may be unavailable */ }
  db = new WxDB();
}

/** Encrypted record store for one unlocked profile. It can reach only its own object store. */
export class Vault {
  readonly profile: Profile;
  private key: CryptoKey;
  private duressKey: CryptoKey | null;
  private get t(): Table<VaultRow, number> { return this.profile === 'a' ? db.c1 : db.c2; }
  constructor(u: Unlocked) {
    this.profile = u.profile; this.key = u.key; this.duressKey = u.duressKey;
  }
  async getOne<T>(kind: Kind): Promise<T | null> {
    const row = await this.t.where({ kind }).first();
    return row ? decryptJson<T>(this.key, row) : null;
  }
  async setOne(kind: Kind, value: unknown): Promise<void> {
    const box = await encryptJson(this.key, value);
    const t = this.t;
    await db.transaction('rw', t, async () => {
      await t.where({ kind }).delete();
      await t.add({ kind, ...box, at: Date.now() });
    });
  }
  async clear(kind: Kind): Promise<void> {
    await this.t.where({ kind }).delete();
  }
  async list<T>(kind: Kind): Promise<{ id: number; value: T }[]> {
    const rows = await this.t.where({ kind }).sortBy('at');
    return Promise.all(rows.map(async (r) => ({ id: r.id!, value: await decryptJson<T>(this.key, r) })));
  }
  async add(kind: Kind, value: unknown): Promise<number> {
    return this.t.add({ kind, ...(await encryptJson(this.key, value)), at: Date.now() }) as Promise<number>;
  }
  async remove(id: number): Promise<void> {
    await this.t.delete(id);
  }
  /** Real profile only: keeps a copy of her trusted people under the duress key, for the decoy-code alert. */
  async setDuressCopy(value: unknown): Promise<void> {
    if (!this.duressKey || this.profile !== 'a') return;
    const box = await encryptJson(this.duressKey, value);
    await db.transaction('rw', db.c3, async () => {
      await db.c3.clear();
      await db.c3.add({ ...box, at: Date.now() });
    });
  }
  /** Decoy profile only: reads that copy to send the silent alert. Read-only. */
  async getDuressCopy<T>(): Promise<T | null> {
    if (!this.duressKey || this.profile !== 'b') return null;
    const row = await db.c3.toCollection().first();
    return row ? decryptJson<T>(this.duressKey, row) : null;
  }
  forget(): void {
    // Drop references so the keys can be garbage-collected.
    this.key = null as unknown as CryptoKey;
    this.duressKey = null;
  }
}
