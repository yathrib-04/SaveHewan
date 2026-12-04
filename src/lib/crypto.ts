// All cryptography uses the Web Crypto API only (no libraries).
// - PBKDF2-SHA256 (150,000 iterations) turns her secret code into 512 bits:
//     first 256 bits  -> a verifier we store (to recognise the code)
//     last 256 bits   -> the AES-256-GCM key (never stored)
//   Knowing the verifier does not reveal the key half.
// - AES-256-GCM encrypts everything she saves on the device and every share.
// - RSA-OAEP 2048 (SHA-256) wraps a one-time share key for a centre.
// - SHA-256 makes the proof fingerprints and the share-code hash.

export const PBKDF2_ITERATIONS = 150_000;
const enc = new TextEncoder();
const dec = new TextDecoder();

type Bytes = Uint8Array<ArrayBuffer>;

export function randomBytes(n: number): Bytes {
  const out = new Uint8Array(new ArrayBuffer(n));
  crypto.getRandomValues(out);
  return out;
}

export function b64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function unb64(s: string): Bytes {
  const bin = atob(s);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function toHex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Constant-time string comparison (both are short base64 strings). */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export interface Derived { verifier: string; key: CryptoKey }

export async function deriveFromCode(code: string, salt: Bytes, iterations = PBKDF2_ITERATIONS): Promise<Derived> {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base, 512));
  const verifier = b64(bits.slice(0, 32));
  const key = await crypto.subtle.importKey('raw', bits.slice(32, 64), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt', 'wrapKey', 'unwrapKey']);
  bits.fill(0);
  return { verifier, key };
}

export interface Box { iv: string; ct: string }

export async function encryptBytes(key: CryptoKey, data: Bytes): Promise<Box> {
  const iv = randomBytes(12);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  return { iv: b64(iv), ct: b64(ct) };
}

export async function decryptBytes(key: CryptoKey, box: Box): Promise<Bytes> {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
  return new Uint8Array(pt);
}

export async function encryptJson(key: CryptoKey, value: unknown): Promise<Box> {
  return encryptBytes(key, enc.encode(JSON.stringify(value)));
}

export async function decryptJson<T>(key: CryptoKey, box: Box): Promise<T> {
  return JSON.parse(dec.decode(await decryptBytes(key, box))) as T;
}

export async function sha256Hex(data: string | Bytes | ArrayBuffer): Promise<string> {
  const input = typeof data === 'string' ? enc.encode(data) : data;
  return toHex(await crypto.subtle.digest('SHA-256', input));
}

/** A fresh, extractable AES key used for exactly one share. */
export async function newShareKey(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

export async function exportRawKey(key: CryptoKey): Promise<string> {
  return b64(await crypto.subtle.exportKey('raw', key));
}

export async function importRawKey(raw: string): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', unb64(raw), { name: 'AES-GCM' }, true, ['encrypt', 'decrypt']);
}

const RSA = { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' } as const;

/** Centre keypair. The private key is NOT extractable: it never leaves that browser. */
export async function generateCentreKeyPair(): Promise<CryptoKeyPair> {
  return crypto.subtle.generateKey(RSA, false, ['wrapKey', 'unwrapKey']);
}

export async function exportPublicJwk(pub: CryptoKey): Promise<JsonWebKey> {
  return crypto.subtle.exportKey('jwk', pub);
}

export async function importPublicJwk(jwk: JsonWebKey): Promise<CryptoKey> {
  return crypto.subtle.importKey('jwk', jwk, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['wrapKey']);
}

export async function wrapForCentre(shareKey: CryptoKey, centrePub: CryptoKey): Promise<string> {
  return b64(await crypto.subtle.wrapKey('raw', shareKey, centrePub, { name: 'RSA-OAEP' }));
}

export async function unwrapAsCentre(wrapped: string, centrePriv: CryptoKey): Promise<CryptoKey> {
  return crypto.subtle.unwrapKey('raw', unb64(wrapped), centrePriv, { name: 'RSA-OAEP' }, { name: 'AES-GCM' }, false, ['decrypt']);
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L

/** One-time share code "XXX-XXX" with no modulo bias. */
export function makeShareCode(): string {
  const out: string[] = [];
  const limit = 256 - (256 % CODE_ALPHABET.length);
  while (out.length < 6) {
    for (const b of randomBytes(16)) {
      if (b < limit && out.length < 6) out.push(CODE_ALPHABET[b % CODE_ALPHABET.length]);
    }
  }
  return out.slice(0, 3).join('') + '-' + out.slice(3).join('');
}

/** Accepts "abc def", "ABC-DEF", "abcdef" -> "ABC-DEF" (or '' if not a valid code). */
export function normaliseCode(input: string): string {
  const s = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (s.length !== 6 || [...s].some((ch) => !CODE_ALPHABET.includes(ch))) return '';
  return s.slice(0, 3) + '-' + s.slice(3);
}

export async function codeHash(code: string): Promise<string> {
  return sha256Hex('savehewan-share:' + normaliseCode(code));
}
