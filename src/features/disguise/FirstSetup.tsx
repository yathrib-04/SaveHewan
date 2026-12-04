import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Btn, LangSwitch } from '../../components/ui.tsx';
import { createSetup } from '../../lib/db.ts';
import { useLang } from '../../lib/i18n/index.ts';

const field = 'h-14 px-4 rounded-2xl border border-line2 bg-white text-[20px] tracking-[6px] text-ink w-full';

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
    <div className="min-h-full col py-6 flex flex-col gap-4 animate-up">
      <div className="flex justify-between items-center">
        <div className="font-bold text-[18px]">SaveHewan<span className="text-accent">.</span></div>
        <LangSwitch />
      </div>
      <div className="w-14 h-14 rounded-full bg-soft flex items-center justify-center mt-4"><KeyRound size={28} strokeWidth={1.8} aria-hidden /></div>
      <h1 className="m-0 text-[28px] font-bold leading-tight">{s.suWelcome}</h1>
      <p className="m-0 text-[16px] text-muted leading-normal">{s.suIntro}</p>
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <label className="flex flex-col gap-1.5 text-[16px] font-semibold">{s.suCode}
          <input className={field} type="password" inputMode="numeric" autoComplete="off" value={code} onChange={(e) => { setCode(digits(e.target.value)); setErr(''); }} />
        </label>
        <label className="flex flex-col gap-1.5 text-[16px] font-semibold">{s.suRepeat}
          <input className={field} type="password" inputMode="numeric" autoComplete="off" value={again} onChange={(e) => { setAgain(digits(e.target.value)); setErr(''); }} />
        </label>
        <div className="text-[14px] font-semibold text-accent-ink bg-accent-soft rounded-xl px-3 py-2.5">{s.suPinWarn}</div>
        <label className="flex flex-col gap-1.5 text-[16px] font-semibold mt-2">{s.suDecoy}
          <input className={field} type="password" inputMode="numeric" autoComplete="off" value={decoy} onChange={(e) => { setDecoy(digits(e.target.value)); setErr(''); }} />
          <span className="text-[14px] font-normal text-muted leading-normal">{s.suDecoyHelp}</span>
        </label>
        {err && <div role="alert" className="text-[15px] text-accent-ink">{err}</div>}
        <Btn type="submit" variant="accent" big disabled={busy} className="mt-2">{busy ? s.suSaving : s.suStart}</Btn>
      </form>
    </div>
  );
}
