import { useEffect, useMemo, useState } from 'react';
import { FileText, Plus, Printer } from 'lucide-react';
import { Btn } from '../../components/ui.tsx';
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
        <div className="animate-pop bg-white border border-line rounded-md px-[18px] py-[22px] flex flex-col gap-3">
          <div className="text-[12px] tracking-[1.5px] text-muted">SAVEHEWAN · SYNTHETIC DEMO</div>
          <div className="text-[22px] font-bold">{s.summaryTitle}</div>
          <div className="text-[13px] text-muted">{fmt(Date.now())}</div>
          {proofs.map((p, i) => (
            <div key={p.id} className="border-t border-[#ECE8E2] pt-2.5 flex flex-col gap-[3px]">
              <span className="text-[15px] font-semibold break-words">{i + 1}. {title(p.value)}</span>
              <span className="text-[13px] text-muted">{fmt(p.value.at)}</span>
              <span className="font-mono text-[11px] break-all">SHA-256 {p.value.hash}</span>
            </div>
          ))}
          <div className="text-[12px] text-muted leading-normal border-t border-[#ECE8E2] pt-2.5">{s.summaryNote}</div>
        </div>
        <div className="no-print flex gap-2.5">
          <Btn className="flex-1 font-semibold text-[16px]" onClick={() => setSummary(false)}>{s.back}</Btn>
          <button type="button" aria-label="Print" onClick={() => window.print()} className="w-14 min-h-14 rounded-[18px] border border-line2 bg-white flex items-center justify-center"><Printer size={22} aria-hidden /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="col animate-up py-6 flex flex-col gap-3">
      <h2 className="m-0 text-[28px] font-bold">{s.proof}</h2>
      <p className="m-0 text-[15px] text-muted leading-normal">{s.proofExplain}</p>
      <label onClick={suspendHideLock} className="min-h-16 rounded-[20px] bg-ink text-white text-[17px] font-bold flex items-center justify-center gap-2.5 cursor-pointer">
        <Plus size={22} aria-hidden />{s.addPhoto}
        <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
      </label>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void saveNote(); }}>
        <input aria-label={s.addNote} value={note} onChange={(e) => setNote(e.target.value)} placeholder={s.notePh} maxLength={1000}
          className="flex-1 min-w-0 h-[54px] rounded-2xl border border-line2 bg-white px-3.5 text-[16px]" />
        <button type="submit" className="min-h-[54px] px-4 rounded-2xl border border-line2 bg-white text-[15px] font-semibold">{s.stamp}</button>
      </form>
      {proofs.length === 0 && <div className="p-6 rounded-[18px] border border-dashed border-line2 text-center text-muted text-[15px]">{s.noProof}</div>}
      {proofs.map((p) => (
        <div key={p.id} className="animate-up flex gap-3 p-3 rounded-[18px] bg-white border border-line">
          {urls.get(p.id)
            ? <img src={urls.get(p.id)} alt="" className="shrink-0 w-16 h-16 rounded-xl object-cover" />
            : <div className="shrink-0 w-16 h-16 rounded-xl bg-soft flex items-center justify-center"><FileText size={24} strokeWidth={1.8} aria-hidden /></div>}
          <div className="flex flex-col gap-[3px] min-w-0">
            <span className="text-[15px] font-semibold truncate">{title(p.value)}</span>
            <span className="text-[13px] text-muted">{s.stampLabel} · {fmt(p.value.at)}</span>
            <span className="font-mono text-[12px] text-accent">{p.value.hash.slice(0, 16)}…</span>
          </div>
        </div>
      ))}
      {proofs.length > 0 && <Btn className="border-ink text-[16px]" onClick={() => setSummary(true)}>{s.summary}</Btn>}
    </div>
  );
}
