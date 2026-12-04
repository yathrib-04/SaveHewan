import { useEffect, useMemo, useRef, useState } from 'react';
import Dexie, { type Table } from 'dexie';
import { LangSwitch } from '../../components/ui.tsx';
import { BACKEND_MODE, makeCentreApi, type ShareRow } from '../../lib/backend/index.ts';
import { codeHash, decryptJson, exportPublicJwk, generateCentreKeyPair, normaliseCode, unwrapAsCentre } from '../../lib/crypto.ts';
import { useLang } from '../../lib/i18n/index.ts';
import { SAMPLE_CENTRES, type Centre } from '../../lib/sampleData.ts';
import { storyRows, type SharePayload } from '../safe/storyRows.ts';

// The centre's RSA keypair lives only in this browser. The private key is not extractable.
class CentreDB extends Dexie {
  keys!: Table<{ centreId: string; pair: CryptoKeyPair }, string>;
  constructor() { super('wx-centre'); this.version(1).stores({ keys: 'centreId' }); }
}
const cdb = new CentreDB();

async function centreKeys(centreId: string): Promise<CryptoKeyPair> {
  const hit = await cdb.keys.get(centreId);
  if (hit) return hit.pair;
  const pair = await generateCentreKeyPair();
  await cdb.keys.put({ centreId, pair });
  return pair;
}

const box = 'h-14 rounded-[14px] border border-[#B8C2CC] bg-white px-4 text-[16px] text-slate';
const dark = 'min-h-14 rounded-[14px] border-0 bg-slate text-white text-[16px] font-bold disabled:opacity-60';

/** Counsellor screen. Demo login with a synthetic centre account. */
export function CentreScreen() {
  const { s, L } = useLang();
  const api = useMemo(() => makeCentreApi(), []);
  const [centre, setCentre] = useState<Centre | null>(null);
  const [pair, setPair] = useState<CryptoKeyPair | null>(null);
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [sample, setSample] = useState(SAMPLE_CENTRES[0].id);
  const [input, setInput] = useState('');
  const [bad, setBad] = useState(false);
  const [err, setErr] = useState('');
  const [shareId, setShareId] = useState<string | null>(null);
  const [row, setRow] = useState<ShareRow | null>(null);
  const [payload, setPayload] = useState<SharePayload | null>(null);
  const [busy, setBusy] = useState(false);
  const opened = useRef<string | null>(null);

  useEffect(() => { document.title = 'Counsellor'; return () => { document.title = 'Weather'; }; }, []);

  const signIn = async () => {
    setBusy(true); setErr('');
    try {
      const c = await api.signIn(email, pw, sample);
      const p = await centreKeys(c.id);
      await api.setPublicKey(c.id, await exportPublicJwk(p.publicKey));
      setCentre(c); setPair(p); setPw('');
    } catch (e) { setErr(e instanceof Error ? e.message : 'Sign-in failed'); } finally { setBusy(false); }
  };

  const request = async () => {
    const code = normaliseCode(input);
    if (!code) return setBad(true);
    setBusy(true);
    try {
      const id = await api.requestShare(await codeHash(code));
      if (!id) { setBad(true); return; }
      setShareId(id); setInput('');
    } catch { setBad(true); } finally { setBusy(false); }
  };

  // Follow the share: decrypt on "granted", close immediately on "revoked"/"denied".
  useEffect(() => {
    if (!shareId) return;
    return api.watchShare(shareId, setRow);
  }, [api, shareId]);
  useEffect(() => {
    if (!row || row.status !== 'granted' || !row.wrapped_key || !row.ciphertext || !row.iv || !pair) {
      if (!row || row.status === 'revoked' || row.status === 'denied') setPayload(null);
      return;
    }
    let dead = false;
    (async () => {
      const key = await unwrapAsCentre(row.wrapped_key!, pair.privateKey);
      const p = await decryptJson<SharePayload>(key, { iv: row.iv!, ct: row.ciphertext! });
      if (dead) return;
      setPayload(p);
      if (opened.current !== row.id) { opened.current = row.id; void api.logOpen(row.id).catch(() => undefined); }
    })().catch(() => setPayload(null));
    return () => { dead = true; };
  }, [row, pair, api]);

  const status = row?.status;
  const stopped = !!shareId && (status === 'revoked' || status === 'denied' || (row === null && !!shareId && opened.current !== null));
  const name = centre ? [centre.name_en, centre.name_am, centre.name_om][L] : '';

  return (
    <div className="min-h-full bg-[#EEF1F4] col py-5 flex flex-col gap-3.5 text-slate">
      <div className="flex justify-between items-center">
        <div className="text-[12px] tracking-[1.5px] text-[#4A5563] font-semibold">{s.centreHeader}</div>
        <LangSwitch />
      </div>

      {!centre && (
        <form className="flex flex-col gap-2.5" onSubmit={(e) => { e.preventDefault(); void signIn(); }}>
          {BACKEND_MODE === 'supabase' ? (
            <>
              <input className={box} type="email" autoComplete="username" placeholder="centre@example.org" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
              <input className={box} type="password" autoComplete="current-password" placeholder="••••••••" value={pw} onChange={(e) => setPw(e.target.value)} aria-label="Password" />
            </>
          ) : (
            <label className="flex flex-col gap-1.5 font-semibold">{s.centrePick}
              <select className={box} value={sample} onChange={(e) => setSample(e.target.value)}>
                {SAMPLE_CENTRES.map((c) => <option key={c.id} value={c.id}>{[c.name_en, c.name_am, c.name_om][L]}</option>)}
              </select>
              <span className="text-[12px] font-normal text-[#4A5563]">Local demo mode: synthetic centre, same browser only.</span>
            </label>
          )}
          {err && <div role="alert" className="text-[14px] text-accent-ink">{err}</div>}
          <button type="submit" className={dark} disabled={busy}>{s.centreSignIn}</button>
        </form>
      )}

      {centre && (
        <>
          <div className="text-[20px] font-bold">{name}</div>
          {!shareId && (
            <form className="flex flex-col gap-2.5" onSubmit={(e) => { e.preventDefault(); void request(); }}>
              <label htmlFor="ccode" className="text-[16px] font-semibold">{s.enterCode}</label>
              <input id="ccode" value={input} onChange={(e) => { setInput(e.target.value); setBad(false); }} placeholder="ABC-DEF" autoComplete="off" autoCapitalize="characters"
                className={box + ' text-[22px] tracking-[4px] font-mono uppercase'} />
              {bad && <div className="text-[14px] text-accent-ink">{s.badCode}</div>}
              <button type="submit" className={dark} disabled={busy}>{s.requestAccess}</button>
              <div className="text-[12px] text-[#4A5563]">{s.codeHint}</div>
            </form>
          )}
          {shareId && !payload && !stopped && <div className="p-4 rounded-[14px] bg-white text-[16px]" aria-live="polite">{s.codeHint}</div>}
          {payload && status === 'granted' && (
            <div className="flex flex-col gap-2.5">
              <div className="text-[15px] font-semibold">{s.centreReads}</div>
              {storyRows(s, payload.story).map((r) => (
                <div key={r.k} className="px-3.5 py-3 rounded-xl bg-white flex flex-col gap-0.5">
                  <span className="text-[12px] text-[#4A5563]">{r.k}</span><span className="text-[15px] whitespace-pre-wrap">{r.v}</span>
                </div>
              ))}
              {payload.proofs.length > 0 && (
                <div className="px-3.5 py-3 rounded-xl bg-white flex flex-col gap-2">
                  <span className="text-[12px] text-[#4A5563]">{s.summaryTitle}</span>
                  {payload.proofs.map((p, i) => (
                    <div key={i} className="flex flex-col gap-0.5 border-t first:border-t-0 border-[#E4E7EB] pt-2 first:pt-0">
                      <span className="text-[14px] font-semibold break-words">{i + 1}. {p.kind === 'note' ? s.noteWord + ': ' : ''}{p.title}</span>
                      <span className="text-[12px] text-[#4A5563]">{new Date(p.at).toLocaleString()}</span>
                      <span className="font-mono text-[11px] break-all">SHA-256 {p.hash}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-[12px] text-[#4A5563] leading-normal">{s.noRepeat}</div>
            </div>
          )}
          {stopped && <div className="p-4 rounded-[14px] bg-white text-[16px] leading-normal">{s.centreStopped}</div>}
          {shareId && (stopped || payload) && (
            <button type="button" className="min-h-[52px] rounded-[14px] border border-[#B8C2CC] bg-white text-[15px] font-semibold" onClick={() => { setShareId(null); setRow(null); setPayload(null); opened.current = null; }}>{s.enterCode}</button>
          )}
        </>
      )}
    </div>
  );
}
