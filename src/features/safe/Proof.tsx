import { useEffect, useMemo, useState } from 'react';
import { FileText, Fingerprint, Plus, Printer, Stamp } from 'lucide-react';
import { Btn, Card, ScreenHead, field, ico } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession, type ProofItem } from '../../app/session.tsx';
import { b64, sha256Hex, unb64 } from '../../lib/crypto.ts';
import { useLang } from '../../lib/i18n/index.ts';

const MAX_BYTES = 8 * 1024 * 1024;
const fmt = (t: number) => new Date(t).toLocaleString();

/** My proof: every photo or note gets a SHA-256 fingerprint and a time, and is stored encrypted. */
export function ProofScreen() {
  const { s } = useLang();
  const { suspendHideLock, setBackOverride } = useNav();
  const { proofs, addProof } = useSession();
  const [note, setNote] = useState('');
  const [summary, setSummary] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setBackOverride(summary ? () => { setSummary(false); return true; } : null);
    return () => setBackOverride(null);
  }, [summary, setBackOverride]);

  // Thumbnails only exist in memory while this screen is open.
  const urls = useMemo(() => new Map(proofs.filter((p) => p.value.kind === 'photo' && p.value.data).map((p) => [p.id, URL.createObjectURL(new Blob([unb64(p.value.data!)], { type: p.value.mime }))])), [proofs]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const onFile = async (f: File | undefined) => {
    if (!f || f.size > MAX_BYTES) return;
    setBusy(true);
    const buf = await f.arrayBuffer();
    const item: ProofItem = { kind: 'photo', title: f.name.slice(0, 80), hash: await sha256Hex(buf), at: Date.now(), mime: f.type, data: b64(buf) };
    await addProof(item);
    setBusy(false);
  };
  const saveNote = async () => {
    const t = note.trim().slice(0, 1000);
    if (!t) return;
    await addProof({ kind: 'note', title: t, hash: await sha256Hex(t), at: Date.now() });
    setNote('');
  };
  const title = (p: ProofItem) => (p.kind === 'note' ? s.noteWord + ': ' + p.title : p.title);

  if (summary) {
    return (
      <div className="col animate-up py-6 flex flex-col gap-3">
        <div className="animate-pop bg-surface border-[1.5px] border-line rounded-lg px-5 py-6 flex flex-col gap-3">
          <div className="text-[13px] tracking-[0.1em] text-ink-soft font-semibold">SAVEHEWAN · SYNTHETIC DEMO</div>
          <div className="text-[22px] font-bold">{s.summaryTitle}</div>
          <div className="text-[14px] text-ink-soft">{fmt(Date.now())}</div>
          {proofs.map((p, i) => (
            <div key={p.id} className="border-t border-line pt-2.5 flex flex-col gap-[3px]">
              <span className="text-[15px] font-semibold break-words">{i + 1}. {title(p.value)}</span>
              <span className="text-[13px] text-ink-soft">{fmt(p.value.at)}</span>
              <span className="font-mono text-[12px] break-all">SHA-256 {p.value.hash}</span>
            </div>
          ))}
          <div className="text-[13px] text-ink-soft leading-normal border-t border-line pt-2.5">{s.summaryNote}</div>
        </div>
        <div className="no-print flex gap-2.5">
          <Btn className="flex-1 font-semibold" onClick={() => setSummary(false)}>{s.back}</Btn>
          <button type="button" aria-label="Print" onClick={() => window.print()} className="w-14 min-h-14 rounded-2xl border-[1.5px] border-line bg-surface flex items-center justify-center hover:border-accent"><Printer {...ico()} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="col animate-up py-6 flex flex-col gap-3">
      <ScreenHead title={s.proof} sub={s.proofExplain} listenId="proof" listen={s.proof + '. ' + s.proofExplain} />
      <label onClick={suspendHideLock} className="min-h-16 rounded-2xl bg-ink text-white text-[17px] font-bold flex items-center justify-center gap-2.5 cursor-pointer focus-within:outline-2 focus-within:outline-accent focus-within:outline-offset-2">
        <Plus {...ico()} />{s.addPhoto}
        <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void saveNote(); }}>
        <input aria-label={s.addNote} value={note} onChange={(e) => setNote(e.target.value)} placeholder={s.notePh} maxLength={1000}
          className={field + ' flex-1 min-w-0'} />
        <button type="submit" className="shrink-0 min-h-14 px-4 rounded-2xl border-[1.5px] border-line bg-surface text-[16px] font-semibold flex items-center gap-1.5 hover:border-accent hover:bg-accent-tint"><Stamp {...ico()} className="text-accent" />{s.stamp}</button>
      </form>
      {proofs.length === 0 && <div className="p-6 rounded-2xl border-[1.5px] border-dashed border-line text-center text-ink-soft text-[16px]">{s.noProof}</div>}
      {proofs.map((p) => (
        <Card key={p.id} className="animate-up flex gap-3.5 p-3">
          {urls.get(p.id)
            ? <img src={urls.get(p.id)} alt="" className="shrink-0 w-[72px] h-[72px] rounded-xl object-cover border border-line" />
            : <div className="shrink-0 w-[72px] h-[72px] rounded-xl bg-accent-tint text-accent-ink flex items-center justify-center"><FileText {...ico()} /></div>}
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <span className="text-[16px] font-semibold truncate">{title(p.value)}</span>
            <span className="text-[14px] text-ink-soft">{fmt(p.value.at)}</span>
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink text-white text-[12px] font-semibold"><Stamp size={14} strokeWidth={1.75} aria-hidden />{s.stampLabel}</span>
              <span className="inline-flex items-center gap-1 font-mono text-[13px] text-ink-soft"><Fingerprint size={14} strokeWidth={1.75} aria-hidden />{p.value.hash.slice(0, 8)}…{p.value.hash.slice(-4)}</span>
            </span>
          </div>
        </Card>
      ))}
      {proofs.length > 0 && <Btn className="mt-1" onClick={() => setSummary(true)}>{s.summary}</Btn>}
    </div>
  );
}
