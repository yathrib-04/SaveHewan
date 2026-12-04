import { describe, expect, it } from 'vitest';
import { classify, filterOutput, scrub } from '../../supabase/functions/_shared/hewanCore.ts';
import { handleUssd } from '../../supabase/functions/_shared/ussd.ts';
import { parseAlert } from '../../supabase/functions/_shared/alertInput.ts';
import { alertMessage } from '../../supabase/functions/_shared/alertText.ts';
import { maskPhone } from '../../supabase/functions/_shared/sms.ts';

const deps = { makeCode: () => 'ABC-DEF', makeAppt: () => '1234' };

describe('hewan pipeline', () => {
  it('danger wins over every other intent', () => {
    expect(classify('where can I go, he has a knife')).toBe('danger');
    expect(classify('ቢላ ይዞ መጣ')).toBe('danger');
    expect(classify('na hordofa')).toBe('danger');
  });
  it('keyword intents', () => {
    expect(classify('is a screenshot enough proof')).toBe('proof');
    expect(classify('የት መሄድ እችላለሁ')).toBe('where');
    expect(classify('hello')).toBe('fallback');
  });
  it('scrubs numbers, emails, ids and names but keeps 991/7711', () => {
    const r = scrub('My husband Abebe hit me. Call 0911 223344 or a@b.com, ID AB1234567. Police 991');
    expect(r.scrubbed).toBe(true);
    expect(r.clean).not.toMatch(/Abebe|0911|a@b\.com|AB1234567/);
    expect(r.clean).toContain('991');
    expect(r.clean.startsWith('My husband [name]')).toBe(true);
  });
  it('output filter removes numbers other than 991 / 7711', () => {
    expect(filterOutput('Call 7711 or 0900000000')).toBe('Call 7711 or [•••]');
  });
});

describe('ussd', () => {
  it('starts with the language menu (CON)', () => {
    const r = handleUssd('', deps);
    expect(r.end).toBe(false);
    expect(r.body).toContain('English');
  });
  it('danger ends the session', () => {
    const r = handleUssd('3*1', deps);
    expect(r.end).toBe(true);
    expect(r.effect?.kind).toBe('danger');
    expect(r.body).toContain('991');
  });
  it('save my story gives a one-time code', () => {
    const r = handleUssd('3*3*2*1', deps);
    expect(r.body).toContain('ABC-DEF');
    expect(r.effect).toEqual({ kind: 'saved', cat: 2, when: 1, code: 'ABC-DEF' });
  });
  it('0 goes back; invalid input repeats the menu', () => {
    expect(handleUssd('3*2*0', deps).node).toBe('main');
    expect(handleUssd('3*9', deps).node).toBe('main');
    expect(handleUssd('1*2*1*5', deps).effect).toMatchObject({ kind: 'found', sms: expect.stringContaining('1234') });
  });
});

describe('alerts', () => {
  it('validates and caps contacts; sub-city only by default', () => {
    const a = parseAlert({ lang: 'en', reason: 'sos', subcity: 'Bole', contacts: [{ name: 'Test User 01', phone: '0900000000' }, { name: 'x', phone: 'abc' }] });
    expect(a?.contacts).toHaveLength(1);
    expect(alertMessage('en', a!.subcity, a!.location)).toBe('I need help. This is an automatic message. My area: Bole');
    expect(parseAlert({ lang: 'xx', reason: 'sos', contacts: [] })).toBeNull();
  });
  it('masks phone numbers in logs', () => {
    expect(maskPhone('+251900000000')).toBe('+251•••••••00');
  });
});
