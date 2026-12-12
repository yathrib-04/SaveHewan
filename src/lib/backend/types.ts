import type { HewanReply, Turn } from '../../../supabase/functions/_shared/hewanCore.ts';
import type { Insights } from '../../../supabase/functions/_shared/insights.ts';
import type { Lang } from '../i18n/index.ts';
import type { Centre, Service, ServiceType } from '../sampleData.ts';

export type { HewanReply, Insights, Turn };
export interface Contact { id: number; name: string; phone: string }
export interface GeoPoint { lat: number; lng: number }

/** from: her name as her trusted people know her (server SMS do not come from her number). */
export interface AlertInput { contacts: Contact[]; subcity: string; lang: Lang; /** What fired the alert. 'decoy' = her decoy code was typed (sent silently). */ trigger: 'sos' | 'decoy' | 'timer'; location?: GeoPoint | null; from?: string | null; code?: string | null }
export interface AlertResult { ok: boolean; simulated: boolean }

export type ShareStatus = 'waiting' | 'requested' | 'granted' | 'denied' | 'revoked';
export interface ShareRow {
  id: string; centre_id: string; status: ShareStatus;
  ciphertext: string | null; iv: string | null; wrapped_key: string | null; expires_at: string;
}
export interface AccessEntry { action: string; at: string }
export interface NewShare { code_hash: string; centre_id: string; ciphertext: string; iv: string; expires_at: string }

/** subcity: where she is going. location: only if she chose to share her exact location with this timer. */
export interface CheckinStart { minutes: number; subcity: string; lang: Lang; contacts: Contact[]; location?: GeoPoint | null; from?: string | null; code?: string | null }

export interface UssdRequest { sessionId: string; serviceCode: string; phoneNumber: string; text: string }

/** Calls that need no identity. */
export interface PublicApi {
  mode: 'supabase' | 'local';
  listServices(type: ServiceType): Promise<Service[]>;
  listCentres(): Promise<Centre[]>;
  ussd(req: UssdRequest): Promise<string>;
}

/** Her side. In Supabase mode it signs in anonymously; the session lives only inside her encrypted vault. */
export interface SurvivorApi extends PublicApi {
  sendAlert(input: AlertInput): Promise<AlertResult>;
  /** Free text only. `turns` is the current conversation, held in memory on the phone; nothing is stored. */
  askHewan(turns: Turn[], lang: Lang, session: string): Promise<HewanReply>;
  createShare(s: NewShare): Promise<{ id: string }>;
  watchShare(id: string, cb: (row: ShareRow | null) => void): () => void;
  grantShare(id: string, wrappedKey: string): Promise<void>;
  denyShare(id: string): Promise<void>;
  revokeShare(id: string): Promise<void>;
  accessLog(id: string): Promise<AccessEntry[]>;
  centrePublicKey(centreId: string): Promise<JsonWebKey | null>;
  startCheckin(c: CheckinStart): Promise<{ id: string; due_at: string } | null>;
  checkinOk(id: string): Promise<void>;
  checkinExtend(id: string, minutes: number): Promise<{ due_at: string } | null>;
  /** Her latest position for a running timer she shares her location with. Deleted with the timer. */
  checkinLocation(id: string, location: GeoPoint): Promise<void>;
  /** Opt-in anonymous count of her story: sub-city + types only. Returns false if nothing was sent. */
  countStory(c: { subcity: string; types: string[] }): Promise<boolean>;
  /** Opens the connection (anonymous sign-in) ahead of time, so an urgent call does not wait for it. */
  ready(): Promise<void>;
  close(): void;
}

/** Partner organisations (/insights). Counts only; anything under 10 arrives as null. */
export interface InsightsApi {
  mode: 'supabase' | 'local';
  signIn(email: string, password: string): Promise<void>;
  load(): Promise<Insights>;
  signOut(): Promise<void>;
}

/** Counsellor side (/centre). */
export interface CentreApi extends PublicApi {
  signIn(email: string, password: string, sampleCentreId?: string): Promise<Centre>;
  signOut(): Promise<void>;
  setPublicKey(centreId: string, jwk: JsonWebKey): Promise<void>;
  requestShare(codeHash: string): Promise<string | null>;
  fetchShare(id: string): Promise<ShareRow | null>;
  logOpen(id: string): Promise<void>;
  watchShare(id: string, cb: (row: ShareRow | null) => void): () => void;
}
