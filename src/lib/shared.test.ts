import { describe, expect, it } from 'vitest';
import { strings } from './i18n/index.ts';
import fs from 'node:fs';
import { chipsFor, cleanReply, detectCrisis, filterOutput, parseTurns, scrub } from '../../supabase/functions/_shared/hewanCore.ts';
import { canOpenLevel, hasCertificate } from '../features/learn/progress.ts';
import { handleUssd } from '../../supabase/functions/_shared/ussd.ts';
import { alertBody, parseAlert, parseLocation, parseSender } from '../../supabase/functions/_shared/alertInput.ts';
import { alertMessage } from '../../supabase/functions/_shared/alertText.ts';
import { getProvider, maskPhone, smsGateProvider, textbeeProvider, toInternational } from '../../supabase/functions/_shared/sms.ts';

const deps = { makeCode: () => 'ABC-DEF', makeAppt: () => '1234' };

describe('hewan pipeline', () => {
  it('violence danger in all three languages', () => {
    expect(detectCrisis('where can I go, he has a knife')).toEqual({ violence: true, selfHarm: false });
    expect(detectCrisis('ቢላ ይዞ መጣ').violence).toBe(true);
    expect(detectCrisis('na hordofa').violence).toBe(true);
    expect(detectCrisis('is a screenshot enough proof')).toEqual({ violence: false, selfHarm: false });
  });
  it('self-harm is separate from violence', () => {
    expect(detectCrisis('I want to kill myself')).toEqual({ violence: false, selfHarm: true });
    expect(detectCrisis('መሞት እፈልጋለሁ').selfHarm).toBe(true);
    expect(detectCrisis("of ajjeesuu yaada").selfHarm).toBe(true);
    expect(detectCrisis('of ajjeesuu yaada').violence).toBe(false);
    expect(detectCrisis('he will kill me and I want to die')).toEqual({ violence: true, selfHarm: true });
  });
  it('chips always offer a person, plus one that fits', () => {
    expect(chipsFor('is a screenshot enough proof')).toEqual(['person', 'safe']);
    expect(chipsFor('where is a shelter')).toEqual(['person', 'finder']);
    expect(chipsFor('hello')[0]).toBe('person');
  });
  it('AI reply check: numbers, links, length, empty', () => {
    expect(cleanReply('Call 0911 223344 or 7711. See https://x.example')).toBe('Call [•••] or 7711. See [•••]');
    expect(cleanReply('   ')).toBe('');
    expect(cleanReply('[•••] 12')).toBe('');
    const long = Array.from({ length: 60 }, () => 'One two three.').join(' ');
    expect(cleanReply(long).split(/\s+/).length).toBeLessThanOrEqual(130);
    expect(cleanReply(long).endsWith('.')).toBe(true);
  });
  it('conversation must be well-formed and end with her message', () => {
    expect(parseTurns([{ role: 'user', text: 'hi' }])).toHaveLength(1);
    expect(parseTurns([{ role: 'user', text: 'hi' }, { role: 'model', text: 'hello' }])).toBeNull();
    expect(parseTurns([{ role: 'system', text: 'x' }])).toBeNull();
    expect(parseTurns(Array.from({ length: 13 }, () => ({ role: 'user', text: 'x' })))).toBeNull();
  });
  it('the Edge Function keyword copy is identical to the reviewed file', () => {
    expect(fs.readFileSync('supabase/functions/_shared/keywords.ts', 'utf8')).toBe(fs.readFileSync('src/lib/safety/keywords.ts', 'utf8'));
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
    const a = parseAlert({ lang: 'en', trigger: 'sos', subcity: 'Bole', contacts: [{ name: 'Test User 01', phone: '0900000000' }, { name: 'x', phone: 'abc' }] });
    expect(a?.contacts).toHaveLength(1);
    expect(alertMessage('en', a!.subcity, a!.location)).toBe('I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer.');
    expect(parseAlert({ lang: 'xx', trigger: 'sos', contacts: [] })).toBeNull();
  });
  it('masks phone numbers in logs', () => {
    expect(maskPhone('+251900000000')).toBe('+251•••••••00');
  });
});

describe('learn game order', () => {
  it('a fresh profile can open only level 1, and has no certificate', () => {
    expect(canOpenLevel([], 1)).toBe(true);
    expect(canOpenLevel([], 2)).toBe(false);
    expect(hasCertificate([])).toBe(false);
  });
  it('levels open strictly in order', () => {
    expect(canOpenLevel([1], 2)).toBe(true);
    expect(canOpenLevel([1, 3], 4)).toBe(false);
    expect(canOpenLevel([1, 2, 3, 4, 5], 6)).toBe(false);
  });
  it('certificate needs 1 to 5', () => {
    expect(hasCertificate([1, 2, 3, 4])).toBe(false);
    expect(hasCertificate([5, 4, 3, 2, 1])).toBe(true);
  });
});

describe('listen button fallbacks', () => {
  it('matches a browser voice to the language, whatever the region suffix', async () => {
    const { voiceMatches } = await import('./audio.ts');
    expect(voiceMatches('am-ET', 'am')).toBe(true);
    expect(voiceMatches('am_ET', 'am')).toBe(true);
    expect(voiceMatches('om', 'om')).toBe(true);
    expect(voiceMatches('en-US', 'am')).toBe(false);
    expect(voiceMatches('amh', 'am')).toBe(false);
  });
  it('has no voice and no clip in a plain node run, so the toast is shown', async () => {
    const { play, hasClip } = await import('./audio.ts');
    expect(hasClip('am', 'does-not-exist')).toBe(false);
    expect(await play({ key: 'k', text: 'hello', lang: 'am', id: 'does-not-exist' })).toBe('none');
  });
});

describe('8 forms of abuse and "Where did it happen?"', () => {
  it('My story, USSD and the shared list use the same 8 forms in the same order', async () => {
    const { TYPE_KEYS } = await import('../features/safe/storyRows.ts');
    const { ABUSE_TYPES } = await import('../../supabase/functions/_shared/taxonomy.ts');
    expect([...TYPE_KEYS]).toEqual([...ABUSE_TYPES]);
    expect(ABUSE_TYPES).toHaveLength(8);
    expect(ABUSE_TYPES).not.toContain('femicide');
    for (const lang of ['am', 'om', 'en'] as const) {
      const s = strings(lang);
      for (const k of ABUSE_TYPES) expect(s[('t' + k[0].toUpperCase() + k.slice(1)) as keyof typeof s]).toBeTruthy();
    }
  });
  it('USSD accepts all 8 categories and nothing past 8', () => {
    expect(handleUssd('3*3*8*1', deps).effect).toMatchObject({ kind: 'saved', cat: 8 });
    expect(handleUssd('3*3*9', deps).node).toBe('cat');
    expect(handleUssd('3*3', deps).body).toContain('8 Other/not sure');
  });
  it('a story saved before the place step still shows, with "None" for the place', async () => {
    const { storyRows } = await import('../features/safe/storyRows.ts');
    const s = strings('en');
    const old = storyRows(s, { types: ['online'], when: 'week', area: 'Bole', words: '', voiceSec: 0 });
    expect(old.find((r) => r.k === s.kPlace)?.v).toBe(s.none);
    expect(old.find((r) => r.k === s.kWhat)?.v).toBe('Digital abuse');
    const fresh = storyRows(s, { types: ['harmful'], place: 'work', when: 'today', area: 'Bole', words: '', voiceSec: 0 });
    expect(fresh.find((r) => r.k === s.kPlace)?.v).toBe('At work or school');
  });
});

describe('Dig deeper decks and Your rights', () => {
  it('each deck has 3 to 5 cards (rights: the 7 legal cards), with at most 2 short sentences', async () => {
    const { DECKS, DECK_ORDER } = await import('./decks.ts');
    expect(DECK_ORDER).toHaveLength(5);
    for (const k of DECK_ORDER) {
      const n = DECKS[k].length;
      if (k === 'rights') expect(n).toBe(7); else { expect(n).toBeGreaterThanOrEqual(3); expect(n).toBeLessThanOrEqual(5); }
      for (const c of DECKS[k]) for (const body of c.body) {
        const sentences = body.replace(/\b(No|Lak)\. /g, '$1 ').split(/[.!?።](?:\s|$)/).filter((x) => x.trim());
        expect(sentences.length, `${c.id}: ${body}`).toBeLessThanOrEqual(2);
      }
    }
    expect(new Set(DECK_ORDER.flatMap((k) => DECKS[k].map((c) => c.id))).size).toBe(DECK_ORDER.reduce((a, k) => a + DECKS[k].length, 0));
  });
  it('rights cards carry the deck facts, the honest note and no invented numbers', async () => {
    const { DECKS } = await import('./decks.ts');
    const en = DECKS.rights.map((c) => `${c.title[0]} ${c.body[0]}`).join(' ');
    for (const f of ['Article 35', 'Article 34', 'Family Code (2000)', 'Criminal Code (2004)', '1156/2019', '1064/2017', 'CEDAW', 'Maputo', 'EWLA', '[verify contact]'])
      expect(en).toContain(f);
    expect(en).toContain('Ethiopia does not yet have one complete law on GBV, and protection for survivors is still limited. Free legal aid can explain your options.');
    const phones = en.match(/\b\d{3,}\b/g) ?? [];
    expect(phones.filter((p) => !['1995', '2000', '2004', '1156', '2019', '1064', '2017'].includes(p))).toEqual([]);
  });
});

describe('Rebuild: work and money support', () => {
  it('has a 5th need with sample entries only', async () => {
    const { SAMPLE_SERVICES, SERVICE_TYPES } = await import('./sampleData.ts');
    expect(SERVICE_TYPES).toContain('work');
    const work = SAMPLE_SERVICES.filter((x) => x.type === 'work');
    expect(work.length).toBeGreaterThanOrEqual(2);
    for (const w of work) { expect(w.is_sample).toBe(true); expect(w.name_en).toContain('(sample)'); expect(w.phone).toBe('[verify]'); }
    expect(new Set(SAMPLE_SERVICES.map((x) => x.id)).size).toBe(SAMPLE_SERVICES.length);
  });
  it('long-term questions point to it, from the chip and from AI replies', async () => {
    const { CHIPS } = await import('../../supabase/functions/_shared/hewanCore.ts');
    expect(CHIPS.rebuild).toEqual(['finderWork', 'person']);
    expect(CHIPS.fallback).toContain('rebuild');
    expect(chipsFor('how can I find a job and earn money')).toEqual(['person', 'finderWork']);
    expect(chipsFor('he controls my money')).toEqual(['person', 'alert']); // abuse still wins
  });
  it('USSD offers it as need 5', () => {
    expect(handleUssd('3*2', deps).body).toContain('5. Work and money support');
    expect(handleUssd('3*2*5*1', deps).effect).toMatchObject({ kind: 'found', need: 5 });
  });
});

describe('insights privacy rule', () => {
  const load = () => import('../../supabase/functions/_shared/insights.ts');
  it('never shows a count below 10, including 0', async () => {
    const { buildInsights, syntheticRows, lastMonths } = await load();
    const months = lastMonths(6, new Date('2026-12-05'));
    expect(months).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
    const ins = buildInsights(syntheticRows(months), months);
    const shown = Object.values(ins.cells).filter((v): v is number => v !== null);
    expect(shown.length).toBeGreaterThan(20);
    expect(shown.every((v) => v >= 10)).toBe(true);
    expect(Object.values(ins.cells).some((v) => v === null)).toBe(true);
    expect(ins.synthetic).toBe(true);
  });
  it('a hidden count can never be worked out by subtraction from a total', async () => {
    const { buildInsights, syntheticRows, lastMonths, ALL } = await load();
    const months = lastMonths(6, new Date('2026-12-05'));
    for (const rows of [syntheticRows(months), [
      { month: months[0], subcity: 'Bole', abuse_type: 'physical', n: 40 },
      { month: months[0], subcity: 'Bole', abuse_type: 'sexual', n: 3 },
    ]]) {
      const ins = buildInsights(rows, months);
      const dims = [[...months, ALL], [...ins.subcities, ALL], [...ins.types, ALL]];
      for (const k of Object.keys(ins.cells)) {
        const p = k.split('|');
        p.forEach((v, d) => {
          if (v !== ALL || ins.cells[k] === null) return;
          const parts = dims[d].filter((x) => x !== ALL).map((x) => { const q = [...p]; q[d] = x; return ins.cells[q.join('|')]; });
          expect(parts.filter((x) => x === null).length, k).not.toBe(1);
        });
      }
    }
  });
  it('ignores anything outside the fixed lists, so no free text or other field can get in', async () => {
    const { buildInsights, cellOf, ALL } = await load();
    const ins = buildInsights([
      { month: '2026-12', subcity: 'Bole', abuse_type: 'physical', n: 12 },
      { month: '2026-12', subcity: 'my street', abuse_type: 'physical', n: 50 },
      { month: '2026-12', subcity: 'Bole', abuse_type: 'he hit me', n: 50 },
    ], ['2026-12']);
    expect(cellOf(ins, '2026-12', 'Bole', 'physical')).toBe(12);
    expect(cellOf(ins, ALL, ALL, ALL)).toBe(12);
    expect(JSON.stringify(ins)).not.toContain('my street');
  });
});

describe('offline silent alert (SMS)', () => {
  it('builds an sms: link to all trusted people with the message filled in', async () => {
    const { smsHref } = await import('./offline.ts');
    const android = smsHref(['+251 91 111 2222', '0922-333-444', 'x'], 'I need help. My area: Bole', 'Mozilla/5.0 (Linux; Android 14)');
    expect(android).toBe('sms:+251911112222,0922333444?body=I%20need%20help.%20My%20area%3A%20Bole');
    expect(smsHref(['0911112222'], 'hi', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)')).toBe('sms:0911112222&body=hi');
  });

  it('uses her current location when the phone found it, else only a sub-city she picked just now', async () => {
    const { alertSmsText } = await import('./offline.ts');
    const s = strings('en');
    const t = { located: s.smsAlertLoc, near: s.smsAlertMsg, plain: s.smsAlertPlain, from: s.smsFrom, code: s.smsCode };
    // Position found: the map link says where she is, so no sub-city that may be out of date.
    expect(alertSmsText(t, 'Bole', { lat: 9.0123456, lng: 38.7612345 }))
      .toBe('I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer. My location on Google Maps: https://maps.google.com/?q=9.01235,38.76123');
    // No position and no place picked just now: no sub-city at all (her usual area is never sent)...
    expect(alertSmsText(t, 'Bole')).toBe('I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer.');
    expect(alertSmsText(t, 'Bole', null)).not.toContain('maps');
    expect(alertSmsText(t, 'Bole', { lat: NaN, lng: 38.7 })).not.toContain('maps');
    // ...or the sub-city she picked on the alert screen just now.
    expect(alertSmsText(t, 'Lideta', null, true)).toContain('I am near Lideta.');
    // Her nickname, exactly as she wrote it, when she gave one; nothing when she did not.
    expect(alertSmsText(t, 'Bole', null, false, 'Sara')).toMatch(/^Sara\. I am in danger/);
    expect(alertSmsText(t, 'Bole', null, false, '  ')).toMatch(/^I am in danger/);
    // The code word first, alone and never labelled, then her nickname, then the message.
    expect(alertSmsText(t, 'Bole', null, false, 'Sara', 'mango')).toMatch(/^Mango\. Sara\. I am in danger/);
    expect(alertSmsText(t, 'Bole', null, false, undefined, 'mango')).toMatch(/^Mango\. I am in danger/);
    expect(alertSmsText(t, 'Bole', null, false, 'Sara', 'mango')).not.toMatch(/code word|this is/i);
    expect(alertSmsText(t, '', null, true)).not.toMatch(/near|Addis/); // 'Not sure': no place at all
    expect(alertSmsText(t, 'Bole')).not.toContain('Bole'); // her usual area alone is never sent
  });

  it('has the alert messages, with a place for the sub-city where needed, in all three languages', () => {
    for (const lang of ['en', 'am', 'om'] as const) {
      const s = strings(lang);
      expect(s.smsAlertMsg).toContain('{area}');
      expect(s.smsAlertPlain).not.toContain('{area}'); // her usual area is never sent
      expect(s.smsAlertLoc).not.toContain('{area}');
      expect(s.smsFrom).toContain('{name}');
      expect(s.smsCode).toContain('{word}');
      // The only number in the message is the real police number, 991.
      for (const msg of [s.smsAlertMsg, s.smsAlertPlain, s.smsAlertLoc]) expect(msg.replace('991', '')).not.toMatch(/\d/);
    }
  });

  it('accepts only real coordinates for alerts and the safety timer', () => {
    expect(parseLocation({ lat: 9.01, lng: 38.76 })).toEqual({ lat: 9.01, lng: 38.76 });
    for (const bad of [null, undefined, {}, { lat: '9', lng: 38 }, { lat: 91, lng: 0 }, { lat: 0, lng: 181 }, { lat: NaN, lng: 0 }, { lat: 0, lng: Infinity }]) {
      expect(parseLocation(bad)).toBeNull();
    }
    const a = parseAlert({ lang: 'en', trigger: 'timer', subcity: 'Bole', contacts: [{ name: 'Test User 01', phone: '0900000000' }], location: { lat: 9.01, lng: 38.76 } });
    expect(alertMessage('en', a!.subcity, a!.location)).toBe('I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer. My location on Google Maps: https://maps.google.com/?q=9.01000,38.76000');
  });
});

describe('server SMS (decoy code and safety timer)', () => {
  it('writes Ethiopian numbers in international format for the gateway', () => {
    expect(toInternational('0911 22 33 44')).toBe('+251911223344');
    expect(toInternational('0711-223344')).toBe('+251711223344');
    expect(toInternational('911223344')).toBe('+251911223344');
    expect(toInternational('251911223344')).toBe('+251911223344');
    expect(toInternational('+251911223344')).toBe('+251911223344');
    expect(toInternational('00441234567890')).toBe('+441234567890');
  });

  it('sends through textbee with the key in a header and never logs the message', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ data: { success: true } }), { status: 200 });
    }) as unknown as typeof fetch;
    const logs: string[] = [];
    const orig = console.info;
    console.info = (m: string) => { logs.push(m); };
    try {
      const r = await textbeeProvider('test-key', 'device-1', fakeFetch).send('0900000000', 'From Test: I need help.');
      expect(r.ok).toBe(true);
    } finally { console.info = orig; }
    expect(calls[0].url).toBe('https://api.textbee.dev/api/v1/gateway/send-sms');
    expect((calls[0].init.headers as Record<string, string>)['x-api-key']).toBe('test-key');
    expect(JSON.parse(calls[0].init.body as string)).toEqual({ recipients: ['+251900000000'], message: 'From Test: I need help.', deviceId: 'device-1' });
    expect(logs.join(' ')).not.toContain('I need help');
    expect(logs.join(' ')).not.toContain('0900000000');
  });

  it('sends through SMS Gateway for Android with basic auth and never logs the message', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ id: 'x', state: 'Pending' }), { status: 202 });
    }) as unknown as typeof fetch;
    const logs: string[] = [];
    const orig = console.info;
    console.info = (m: string) => { logs.push(m); };
    try {
      expect((await smsGateProvider('user1', 'pass1', undefined, fakeFetch).send('0900000000', 'From Test: I need help.')).ok).toBe(true);
    } finally { console.info = orig; }
    expect(calls[0].url).toBe('https://api.sms-gate.app/3rdparty/v1/messages');
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe('Basic ' + btoa('user1:pass1'));
    expect(JSON.parse(calls[0].init.body as string)).toEqual({ textMessage: { text: 'From Test: I need help.' }, phoneNumbers: ['+251900000000'] });
    expect(logs.join(' ')).not.toContain('I need help');
    expect(logs.join(' ')).not.toContain('0900000000');
  });

  it('reports failure instead of pretending, when a gateway refuses or is not set up', async () => {
    const refuse = (async () => new Response('{}', { status: 401 })) as unknown as typeof fetch;
    const orig = console.info;
    console.info = () => {};
    try {
      expect((await textbeeProvider('bad', undefined, refuse).send('0900000000', 'x')).ok).toBe(false);
      expect((await getProvider('textbee', () => undefined).send('0900000000', 'x')).ok).toBe(false);
      expect((await getProvider('smsgate', () => undefined).send('0900000000', 'x')).ok).toBe(false);
      expect((await smsGateProvider('u', 'p', undefined, refuse).send('0900000000', 'x')).ok).toBe(false);
    } finally { console.info = orig; }
    expect(getProvider(undefined).name).toBe('mock');
  });

  it('accepts only a plain nickname and code word, so they cannot carry other text', async () => {
    expect(parseSender('  Test   Name ')).toBe('Test Name');
    expect(parseSender('ሙከራ ስም')).toBe('ሙከራ ስም');
    for (const bad of ['', '   ', 'Call 0911223344', 'see https://x.example', 'A'.repeat(31), '...', 42, null]) {
      expect(parseSender(bad)).toBeNull();
    }
    const a = parseAlert({ lang: 'en', trigger: 'decoy', subcity: 'Bole', from: 'Test Name', contacts: [{ name: 'Test User 01', phone: '0900000000' }] });
    expect(alertMessage('en', a!.subcity, a!.location, a!.from)).toBe('Test Name. I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer.');
    // The server's decoy and timer alerts are the same message as her own SMS: code word, nickname, message.
    const { alertSmsText } = await import('./offline.ts');
    const s = strings('en');
    const own = alertSmsText({ located: s.smsAlertLoc, near: s.smsAlertMsg, plain: s.smsAlertPlain, from: s.smsFrom, code: s.smsCode }, 'Bole', null, false, 'Sara', 'mango');
    expect(alertMessage('en', 'Bole', null, 'Sara', 'mango')).toBe(own);
    expect(alertMessage('en', 'Lideta', null, 'Sara', 'mango', true)).toMatch(/^Mango\. Sara\. I am in danger.*I am near Lideta\./);
    expect(parseAlert({ lang: 'en', trigger: 'decoy', subcity: 'Bole', code: 'mango 123', contacts: [{ name: 'Test User 01', phone: '0900000000' }] })!.code).toBeNull(); // letters only, like her nickname
    for (const lang of ['am', 'om'] as const) expect(alertMessage(lang, 'Bole', null, 'Test')).toContain('Test');
  });

  it('the silent alert sent by the server is the message she sees on screen', async () => {
    const { alertSmsText } = await import('./offline.ts');
    const s = strings('en');
    const t = { located: s.smsAlertLoc, near: s.smsAlertMsg, plain: s.smsAlertPlain, from: s.smsFrom, code: s.smsCode };
    const contacts = [{ name: 'Test User 01', phone: '0900000000' }];
    const req = (o: Record<string, unknown>) => alertBody(parseAlert({ lang: 'en', trigger: 'sos', contacts, from: 'Sara', code: 'mango', ...o })!);
    // "Not sure": no sub-city at all.
    expect(req({ subcity: '' })).toBe(alertSmsText(t, '', null, true, 'Sara', 'mango'));
    expect(req({ subcity: '' })).not.toContain('near');
    // A sub-city she picked just now.
    expect(req({ subcity: 'Kirkos' })).toBe(alertSmsText(t, 'Kirkos', null, true, 'Sara', 'mango'));
    expect(req({ subcity: 'Kirkos' })).toContain('I am near Kirkos.');
    // Her exact location: the map link, no sub-city.
    const loc = { lat: 9.01234, lng: 38.76543 };
    expect(req({ subcity: 'Kirkos', location: loc })).toBe(alertSmsText(t, 'Kirkos', loc, true, 'Sara', 'mango'));
    // The decoy never names her usual area.
    expect(alertBody(parseAlert({ lang: 'en', trigger: 'decoy', contacts, subcity: 'Bole' })!)).not.toContain('Bole');
  });
});
