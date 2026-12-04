import { describe, expect, it } from 'vitest';
import {
  codeHash, decryptJson, deriveFromCode, encryptJson, exportPublicJwk, generateCentreKeyPair, importPublicJwk,
  makeShareCode, newShareKey, normaliseCode, randomBytes, safeEqual, sha256Hex, unwrapAsCentre, wrapForCentre,
} from './crypto.ts';

const FAST = 1000; // fewer iterations to keep the test quick; production uses 150,000

describe('crypto', () => {
  it('derives the same verifier for the same code and salt, different for another code', async () => {
    const salt = randomBytes(16);
    const a = await deriveFromCode('2580', salt, FAST);
    const b = await deriveFromCode('2580', salt, FAST);
    const c = await deriveFromCode('2581', salt, FAST);
    expect(safeEqual(a.verifier, b.verifier)).toBe(true);
    expect(safeEqual(a.verifier, c.verifier)).toBe(false);
  });

  it('encrypts and decrypts JSON; the wrong code cannot decrypt', async () => {
    const salt = randomBytes(16);
    const { key } = await deriveFromCode('2580', salt, FAST);
    const box = await encryptJson(key, { types: ['physical'], area: 'Lideta' });
    expect(box.ct).not.toContain('Lideta');
    expect(await decryptJson(key, box)).toEqual({ types: ['physical'], area: 'Lideta' });
    const wrong = await deriveFromCode('1111', salt, FAST);
    await expect(decryptJson(wrong.key, box)).rejects.toBeTruthy();
  });

  it('does not let the derived key be exported', async () => {
    const { key } = await deriveFromCode('2580', randomBytes(16), FAST);
    expect(key.extractable).toBe(false);
  });

  it('sha256 matches a known vector', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('wraps a share key for a centre and only the centre can unwrap it', async () => {
    const centre = await generateCentreKeyPair();
    const pub = await importPublicJwk(await exportPublicJwk(centre.publicKey));
    const shareKey = await newShareKey();
    const box = await encryptJson(shareKey, { hello: 'centre' });
    const wrapped = await wrapForCentre(shareKey, pub);
    const unwrapped = await unwrapAsCentre(wrapped, centre.privateKey);
    expect(await decryptJson(unwrapped, box)).toEqual({ hello: 'centre' });
    const other = await generateCentreKeyPair();
    await expect(unwrapAsCentre(wrapped, other.privateKey)).rejects.toBeTruthy();
    expect(centre.privateKey.extractable).toBe(false);
  });

  it('makes valid XXX-XXX codes and normalises input', async () => {
    for (let i = 0; i < 50; i++) expect(makeShareCode()).toMatch(/^[A-HJKMNP-Z2-9]{3}-[A-HJKMNP-Z2-9]{3}$/);
    expect(normaliseCode(' abc def ')).toBe('ABC-DEF');
    expect(normaliseCode('ab0-def')).toBe('');
    expect(await codeHash('abc-def')).toBe(await codeHash('ABCDEF'));
  });
});
