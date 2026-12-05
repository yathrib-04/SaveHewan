import { useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { Btn, LangSwitch, cx, field as baseField } from '../../components/ui.tsx';
import { createSetup } from '../../lib/db.ts';
import { useLang } from '../../lib/i18n/index.ts';

const field = cx(baseField, 'pr-14 text-[20px] tracking-[6px]');

/** Numeric code input with a show/hide (eye) toggle. */
function PinInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { s } = useLang();
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input className={field} type={show ? 'text' : 'password'} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? s.hideCode : s.showCode} aria-pressed={show}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl flex items-center justify-center bg-transparent border-0 text-ink-soft hover:text-ink">
        {show ? <EyeOff size={22} aria-hidden /> : <Eye size={22} aria-hidden />}
      </button>
    </div>
  );
}

/** First open only: choose the secret code (and optional decoy). Only a verifier is saved. */
export function FirstSetup({ onDone }: { onDone: () => void }) {
  const { s } = useLang();
  const [code, setCode] = useState('');
  const [again, setAgain] = useState('');
  const [decoy, setDecoy] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 8);

  const save = async () => {
    if (!/^\d{4,8}$/.test(code)) return setErr(s.suBadLen);
    if (code !== again) return setErr(s.suMismatch);
    if (decoy && !/^\d{4,8}$/.test(decoy)) return setErr(s.suBadLen);
    if (decoy && decoy === code) return setErr(s.suSame);
    setBusy(true);
    await createSetup(code, decoy || undefined);
    setCode(''); setAgain(''); setDecoy('');
    onDone();
  };

  return (
    <main className="min-h-full col py-6 flex flex-col gap-4 animate-up">
      <div className="flex justify-between items-center">
        <div className="font-bold text-[18px]">SaveHewan<span className="text-accent">.</span></div>
        <LangSwitch />
      </div>
      <div className="w-14 h-14 rounded-full bg-accent-tint text-accent-ink flex items-center justify-center mt-4"><KeyRound size={28} strokeWidth={1.75} aria-hidden /></div>
      <h1 className="m-0 text-[28px] sm:text-[32px] font-bold leading-[1.2] tracking-[-0.01em]">{s.suWelcome}</h1>
      <p className="m-0 text-[16px] text-ink-soft leading-normal">{s.suIntro}</p>
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <label className="flex flex-col gap-1.5 text-[16px] font-semibold">{s.suCode}
          <PinInput value={code} onChange={(v) => { setCode(digits(v)); setErr(''); }} />
        </label>
        <label className="flex flex-col gap-1.5 text-[16px] font-semibold">{s.suRepeat}
          <PinInput value={again} onChange={(v) => { setAgain(digits(v)); setErr(''); }} />
        </label>
        <div className="text-[15px] font-semibold text-accent-ink bg-accent-tint border-[1.5px] border-accent rounded-2xl px-3.5 py-3">{s.suPinWarn}</div>
        <label className="flex flex-col gap-1.5 text-[16px] font-semibold mt-2">{s.suDecoy}
          <PinInput value={decoy} onChange={(v) => { setDecoy(digits(v)); setErr(''); }} />
          <span className="text-[15px] font-normal text-ink-soft leading-normal">{s.suDecoyHelp}</span>
        </label>
        {err && <div role="alert" className="text-[15px] text-accent-ink">{err}</div>}
        <Btn type="submit" variant="accent" big disabled={busy} className="mt-2">{busy ? s.suSaving : s.suStart}</Btn>
      </form>
    </main>
  );
}
