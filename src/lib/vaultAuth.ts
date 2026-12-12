import type { SupportedStorage } from '@supabase/supabase-js';
import type { Contact } from './backend/index.ts';
import type { Lang } from './i18n/index.ts';
import type { Vault } from './db.ts';

/** Her trusted people, copied under the duress key so the decoy code can alert them. */
/** precise: she turned on her exact location for automatic alerts. myName: her name for those alerts. Both absent in older copies. */
export interface DuressCopy { contacts: Contact[]; area: string; lang: Lang; precise?: boolean; myName?: string; codeWord?: string }

/** Supabase auth storage that lives in memory and is persisted only inside the encrypted vault. */
export function vaultAuthStorage(vault: Vault, initial: Record<string, string>): SupportedStorage {
  const map = new Map(Object.entries(initial));
  let t: ReturnType<typeof setTimeout> | undefined;
  const persist = () => { clearTimeout(t); t = setTimeout(() => { void vault.setOne('auth', Object.fromEntries(map)); }, 200); };
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); persist(); },
    removeItem: (k) => { map.delete(k); persist(); },
  };
}
