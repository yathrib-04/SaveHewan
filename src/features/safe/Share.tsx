import { useEffect, useState } from 'react';
import { Btn, DemoNote, Option } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession, type ShareRecord } from '../../app/session.tsx';
import type { AccessEntry } from '../../lib/backend/index.ts';
import { codeHash, encryptJson, exportRawKey, makeShareCode, newShareKey } from '../../lib/crypto.ts';
import { fill, useLang } from '../../lib/i18n/index.ts';
import type { Centre } from '../../lib/sampleData.ts';
import type { SharePayload } from './storyRows.ts';
import { DEMO } from '../../lib/demo.ts';
import { useOnline } from '../../lib/offline.ts';

const DAY = 24 * 60 * 60 * 1000;

/**
 * Share with a centre. Her phone encrypts the story with a fresh key and uploads only ciphertext.
 * The key is wrapped for the centre only after she says yes.
 */
export function ShareScreen() {
  const { s, L } = useLang();
  const { go, suspendHideLock } = useNav();
  const { api, story, proofs, shares, saveShares, respondConsent } = useSession();
  const [centres, setCentres] = useState<Centre[]>([]);
  const [pick, setPick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [log, setLog] = useState<AccessEntry[]>([]);
  const [fresh, setFresh] = useState(false);
  const online = useOnline();
  const cur: ShareRecord | undefined = fresh ? undefined : shares[shares.length - 1];

  useEffect(() => { api.listCentres().then(setCentres).catch(() => setErr(true)); }, [api]);
  useEffect(() => {
    if (cur?.status !== 'granted') return;
    let dead = false;
    const pull = () => api.accessLog(cur.id).then((l) => { if (!dead) setLog(l); }).catch(() => undefined);
    void pull();
    const t = setInterval(pull, 3000);
    return () => { dead = true; clearInterval(t); };
  }, [api, cur?.id, cur?.status]);

  if (!story) {
    return (
      <div className="col animate-up py-6 flex flex-col gap-3.5">
        <h2 className="m-0 text-[26px] font-bold leading-snug">{s.needStory}</h2>
        <Btn variant="accent" onClick={() => go('story')}>{s.myStory}</Btn>
      </div>
    );
  }

  const makeCode = async () => {
    const centre = centres[pick];
    if (!centre) return;
    setBusy(true); setErr(false);
    try {
      const code = makeShareCode();
      const key = await newShareKey();
      const payload: SharePayload = {
        v: 1,
        story: { types: story.types, when: story.when, place: story.place ?? null, area: story.area, words: story.words, voiceSec: story.voice?.sec ?? 0 },
        proofs: proofs.map(({ value: p }) => ({ kind: p.kind, title: p.title, hash: p.hash, at: p.at })),
      };
      const box = await encryptJson(key, payload);
      const expiresAt = new Date(Date.now() + DAY).toISOString();
      const { id } = await api.createShare({ code_hash: await codeHash(code), centre_id: centre.id, ciphertext: box.ct, iv: box.iv, expires_at: expiresAt });
      const rec: ShareRecord = { id, code, centreId: centre.id, names: [centre.name_en, centre.name_am, centre.name_om], key: await exportRawKey(key), expiresAt, status: 'waiting' };
      // Keep only open shares plus this one, so old keys do not pile up.
      await saveShares([...shares.filter((x) => x.status === 'waiting' || x.status === 'requested' || x.status === 'granted'), rec]);
      setFresh(false);
    } catch { setErr(true); } finally { setBusy(false); }
  };

  const revoke = async () => {
    if (!cur) return;
    setBusy(true);
    try {
      await api.revokeShare(cur.id);
      await saveShares(shares.map((x) => (x.id === cur.id ? { ...x, status: 'revoked', key: '' } : x)));
    } catch { setErr(true); } finally { setBusy(false); }
  };

  const demoLink = DEMO && (
    <button type="button" onClick={() => { suspendHideLock(); window.open('/centre', '_blank', 'noopener'); }} className="min-h-[52px] rounded-2xl border border-dashed border-muted bg-transparent text-[14px] font-semibold">{s.demoCentre}</button>
  );
  const name = cur?.names[L] ?? '';

  return (
    <div className="col animate-up flex-1 py-6 flex flex-col gap-3.5">
      {/* Sharing needs the server: say so plainly offline. Nothing is queued. */}
      {!online && <div role="status" className="p-3.5 rounded-[16px] bg-chip text-[15px] font-semibold leading-snug">{s.needsNet}</div>}
      {err && online && <div role="alert" className="text-[15px] text-accent-ink">{s.netError}</div>}

      {!cur && (
        <div className="flex flex-col gap-3">
          <h2 className="m-0 text-[26px] font-bold">{s.chooseCentre}</h2>
          {centres.map((c, i) => <Option key={c.id} on={pick === i} onClick={() => setPick(i)} className="min-h-16 text-[16px]">{[c.name_en, c.name_am, c.name_om][L]}</Option>)}
          <Btn variant="accent" className="mt-1.5" disabled={busy || !online || !centres.length} onClick={makeCode}>{s.makeCode}</Btn>
          <div className="text-[12px] text-muted">{s.sampleNote}</div>
        </div>
      )}

      {cur && (cur.status === 'waiting' || cur.status === 'requested') && (
        <div className="animate-pop flex flex-col gap-3.5">
          <h2 className="m-0 text-[24px] font-bold leading-snug">{s.codeTitle}</h2>
          <div className="py-[26px] px-2.5 rounded-[22px] bg-white border-2 border-ink text-center text-[40px] font-bold tracking-[6px] font-mono" aria-label={cur.code.split('').join(' ')}>{cur.code}</div>
          <div className="text-[15px] text-muted leading-normal">{s.codeSub}</div>
          <div className="text-[14px] font-semibold">{name}</div>
          {cur.status === 'waiting' && <div className="text-[14px] text-muted" aria-live="polite">{s.waitingCentre}</div>}
          {cur.status === 'requested' && (
            <div className="flex flex-col gap-2.5 p-4 rounded-[18px] bg-white border border-accent">
              <div className="text-[18px] font-bold leading-snug">{fill(s.consentTitle, { c: name })}</div>
              <div className="text-[14px] text-muted leading-normal">{s.consentBody}</div>
              <Btn variant="dark" disabled={busy} onClick={() => { setBusy(true); respondConsent(cur, true).catch(() => setErr(true)).finally(() => setBusy(false)); }}>{s.allow}</Btn>
              <Btn disabled={busy} onClick={() => { setBusy(true); respondConsent(cur, false).catch(() => setErr(true)).finally(() => setBusy(false)); }}>{s.deny}</Btn>
            </div>
          )}
          <Btn className="text-[15px] font-semibold min-h-12" disabled={busy} onClick={revoke}>{s.stopShare}</Btn>
          {demoLink}
        </div>
      )}

      {cur?.status === 'granted' && (
        <div className="animate-pop flex flex-col gap-3">
          <h2 className="m-0 text-[24px] font-bold leading-snug">{fill(s.granted, { c: name })}</h2>
          <div className="text-[14px] text-muted">{s.accessLog}</div>
          {log.filter((l) => l.action === 'opened').map((l, i) => (
            <div key={i} className="px-3.5 py-3 rounded-[14px] bg-white border border-line flex justify-between text-[14px]">
              <span>{name + s.opened}</span><span className="text-muted">{new Date(l.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))}
          <Btn variant="accent" disabled={busy} onClick={revoke}>{s.stopShare}</Btn>
          {demoLink}
        </div>
      )}

      {cur && (cur.status === 'revoked' || cur.status === 'denied') && (
        <div className="animate-pop flex flex-col gap-3.5">
          <h2 className="m-0 text-[24px] font-bold leading-snug">{cur.status === 'denied' ? s.denied : s.revoked}</h2>
          <Btn className="text-[16px] font-semibold" onClick={() => setFresh(true)}>{s.newCode}</Btn>
        </div>
      )}
      {DEMO && cur && api.mode === 'local' && (
        <DemoNote>Local demo mode: the counsellor screen must be another tab of this same browser. Configure Supabase to share across two devices.</DemoNote>
      )}
    </div>
  );
}
