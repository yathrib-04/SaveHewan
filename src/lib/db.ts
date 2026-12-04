// On-device storage (IndexedDB via Dexie). The database name is neutral on purpose.
// Everything sensitive is AES-GCM encrypted BEFORE it is written; only ciphertext is stored.
import Dexie, { type Table } from 'dexie';
import {
  b64, decryptBytes, decryptJson, deriveFromCode, encryptBytes, encryptJson, PBKDF2_ITERATIONS, randomBytes, safeEqual, unb64, type Box,
} from './crypto.ts';

export type Profile = 'a' | 'b'; // a = her real profile, b = decoy profile
export type Kind = 'story' | 'proof' | 'people' | 'auth' | 'shares' | 'checkin' | 'duress';

export interface VaultRow extends Box { id?: number; profile: Profile | 'x'; kind: Kind; at: number }
interface KV { k: string; v: unknown }

export interface SetupRecord {
  iter: number;
  saltA: string; verA: string;
  saltB?: string; verB?: string;
  /** The duress key (raw, base64) encrypted under key A and key B, so the decoy can alert her trusted people. */
  dkA?: Box; dkB?: Box;
}

class WxDB extends Dexie {
  kv!: Table<KV, string>;
  vault!: Table<VaultRow, number>;
  constructor() {
    super('wx-cache');
    this.version(1).stores({ kv: 'k', vault: '++id, [profile+kind]' });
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

/** Encrypted record store for one unlocked profile. */
export class Vault {
  readonly profile: Profile;
  private key: CryptoKey;
  private duressKey: CryptoKey | null;
  constructor(u: Unlocked) {
    this.profile = u.profile; this.key = u.key; this.duressKey = u.duressKey;
  }
  async getOne<T>(kind: Kind): Promise<T | null> {
    const row = await db.vault.where({ profile: this.profile, kind }).first();
    return row ? decryptJson<T>(this.key, row) : null;
  }
  async setOne(kind: Kind, value: unknown): Promise<void> {
    const box = await encryptJson(this.key, value);
    await db.transaction('rw', db.vault, async () => {
      await db.vault.where({ profile: this.profile, kind }).delete();
      await db.vault.add({ profile: this.profile, kind, ...box, at: Date.now() });
    });
  }
  async clear(kind: Kind): Promise<void> {
    await db.vault.where({ profile: this.profile, kind }).delete();
  }
  async list<T>(kind: Kind): Promise<{ id: number; value: T }[]> {
    const rows = await db.vault.where({ profile: this.profile, kind }).sortBy('at');
    return Promise.all(rows.map(async (r) => ({ id: r.id!, value: await decryptJson<T>(this.key, r) })));
  }
  async add(kind: Kind, value: unknown): Promise<number> {
    return db.vault.add({ profile: this.profile, kind, ...(await encryptJson(this.key, value)), at: Date.now() }) as Promise<number>;
  }
  async remove(id: number): Promise<void> {
    await db.vault.delete(id);
  }
  /** Main profile keeps a copy of trusted people under the duress key, for the decoy code alert. */
  async setDuressCopy(value: unknown): Promise<void> {
    if (!this.duressKey || this.profile !== 'a') return;
    const box = await encryptJson(this.duressKey, value);
    await db.transaction('rw', db.vault, async () => {
      await db.vault.where({ profile: 'x', kind: 'duress' }).delete();
      await db.vault.add({ profile: 'x', kind: 'duress', ...box, at: Date.now() });
    });
  }
  async getDuressCopy<T>(): Promise<T | null> {
    if (!this.duressKey) return null;
    const row = await db.vault.where({ profile: 'x', kind: 'duress' }).first();
    return row ? decryptJson<T>(this.duressKey, row) : null;
  }
  forget(): void {
    // Drop references so the keys can be garbage-collected.
    this.key = null as unknown as CryptoKey;
    this.duressKey = null;
  }
}
