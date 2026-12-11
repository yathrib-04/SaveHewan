import { useState } from 'react';
import { Eye, EyeOff, Info } from 'lucide-react';
import { LangSwitch } from '../../components/ui.tsx';
import { createSetup } from '../../lib/db.ts';
import { useLang } from '../../lib/i18n/index.ts';

const field = 'h-[52px] w-full pl-4 pr-12 rounded-xl border border-line2 bg-white text-[18px] tracking-[6px] text-ink focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20';

/** Numeric code input with a show/hide (eye) toggle. */
function PinInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { s } = useLang();
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input className={field} type={show ? 'text' : 'password'} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? s.hideCode : s.showCode} aria-pressed={show}
        className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg flex items-center justify-center bg-transparent border-0 text-muted hover:text-ink">
        {show ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
      </button>
    </div>
  );
}

/** "Secret code (4 to 8 numbers)" becomes the label plus a lighter hint, in every language. */
function LabelText({ text }: { text: string }) {
  const m = /^(.*?)\s*(\(.*\))$/.exec(text);
  return m ? <span>{m[1]} <span className="font-normal text-muted">{m[2]}</span></span> : <span>{text}</span>;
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

  const label = 'flex flex-col gap-1.5 text-[14px] font-semibold text-ink';
  return (
    <div className="min-h-full bg-bg flex flex-col">
      <header className="col h-[72px] flex items-center justify-between">
        <div className="font-bold text-[18px] tracking-[-0.3px]">SaveHewan<span className="text-accent">.</span></div>
        <LangSwitch />
      </header>

      <main className="px-4 pt-8 pb-12 animate-up">
        <div className="mx-auto w-full max-w-[460px] flex flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <h1 className="m-0 text-[28px] sm:text-[32px] font-bold leading-tight tracking-[-0.5px]">{s.suWelcome}</h1>
            <p className="m-0 text-[15px] sm:text-[16px] text-muted leading-normal">{s.suIntro}</p>
          </div>

          <form className="bg-white border border-line rounded-2xl shadow-sm p-6 flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
            <label className={label}><LabelText text={s.suCode} />
              <PinInput value={code} onChange={(v) => { setCode(digits(v)); setErr(''); }} />
            </label>
            <label className={label}>{s.suRepeat}
              <PinInput value={again} onChange={(v) => { setAgain(digits(v)); setErr(''); }} />
            </label>
            <div className="flex gap-2.5 items-start bg-soft rounded-xl px-3.5 py-3 text-[13px] text-ink leading-snug">
              <Info size={16} className="shrink-0 mt-px text-muted" aria-hidden />{s.suPinWarn}
            </div>

            <hr className="m-0 border-0 border-t border-line" />

            <label className={label}><LabelText text={s.suDecoy} />
              <PinInput value={decoy} onChange={(v) => { setDecoy(digits(v)); setErr(''); }} />
              <span className="text-[13px] font-normal text-muted leading-normal">{s.suDecoyHelp}</span>
            </label>
            {err && <div role="alert" className="text-[14px] font-semibold text-accent-ink">{err}</div>}
            <button type="submit" disabled={busy}
              className="mt-1 min-h-[52px] rounded-xl border-0 bg-accent text-white text-[16px] font-bold px-4 hover:bg-accent-hover disabled:opacity-60">
              {busy ? s.suSaving : s.suStart}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
