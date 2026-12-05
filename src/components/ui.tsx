import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { play, playingKey, stop as stopAudio, subscribe } from '../lib/audio.ts';
import { LANGS, useLang, type Lang } from '../lib/i18n/index.ts';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Variant = 'accent' | 'dark' | 'outline' | 'ghost';
const VARIANT: Record<Variant, string> = {
  accent: 'bg-accent text-white border-0',
  dark: 'bg-ink text-white border-0',
  outline: 'bg-white text-ink border border-line2',
  ghost: 'bg-transparent text-ink border-0 underline',
};

export function Btn({ variant = 'outline', big, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; big?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx('rounded-[18px] font-bold text-[17px] px-4 disabled:opacity-60', big ? 'min-h-[60px]' : 'min-h-[56px]', VARIANT[variant], className)}
    />
  );
}

/** Selectable option (chip / answer). Selected = soft terracotta. */
export function Option({ on, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      {...rest}
      className={cx(
        'min-h-[58px] rounded-[18px] border text-[17px] font-semibold text-left px-[18px]',
        on ? 'bg-accent-soft text-accent-ink border-accent' : 'bg-white text-ink border-line',
        className,
      )}
    />
  );
}

export function Page({ children, className, center }: { children: ReactNode; className?: string; center?: boolean }) {
  return <div className={cx('col animate-up flex-1 flex flex-col py-6 gap-3.5', center && 'justify-center', className)}>{children}</div>;
}

export function Title({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cx('m-0 text-[26px] sm:text-[28px] leading-[1.25] font-bold', className)}>{children}</h2>;
}

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('m-0 text-[16px] leading-normal text-muted', className)}>{children}</p>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-[18px] bg-white border border-line p-4', className)}>{children}</div>;
}

export function DemoNote({ children }: { children: ReactNode }) {
  return <div className="text-[12px] text-muted leading-normal p-2.5 border border-dashed border-line2 rounded-xl">{children}</div>;
}

export function Sheet({ children, onClose, closeLabel }: { children: ReactNode; onClose: () => void; closeLabel: string }) {
  return (
    <div className="fixed inset-0 z-20 bg-[rgba(34,34,38,.45)] flex items-end" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="animate-up w-full max-w-[560px] mx-auto bg-bg rounded-t-[26px] px-[18px] pt-[22px] pb-[26px] flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
        {children}
        <button type="button" onClick={onClose} className="min-h-[48px] text-muted text-[15px] bg-transparent border-0">{closeLabel}</button>
      </div>
    </div>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  const labels: Record<Lang, [string, string]> = { am: ['አማ', 'Amharic'], om: ['Oro', 'Afaan Oromoo'], en: ['EN', 'English'] };
  return (
    <div className="flex bg-chip rounded-full p-[3px]" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-label={labels[l][1]}
          aria-pressed={lang === l}
          className={cx('h-[38px] min-w-[44px] px-2 rounded-full text-[13px] font-semibold border-0', lang === l ? 'bg-ink text-white' : 'bg-transparent text-muted')}
        >
          {labels[l][0]}
        </button>
      ))}
    </div>
  );
}

// ---------- toast ----------
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('');
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback((m: string) => {
    clearTimeout(t.current);
    setMsg(m);
    t.current = setTimeout(() => setMsg(''), 2800);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && (
        <div role="status" className="fixed z-30 bottom-[22px] left-[max(18px,calc((100%-560px)/2))] right-[max(18px,calc((100%-560px)/2))] p-[14px_16px] rounded-2xl bg-ink text-white text-[14px] flex items-center gap-2.5">
          <Volume2 size={18} aria-hidden />
          {msg}
        </div>
      )}
    </ToastCtx.Provider>
  );
}

// ---------- listen ----------
/**
 * The one Listen button, used on every card, quiz question, Hewan reply and main screen.
 * Recorded clip (/audio/{lang}/{id}.mp3) first, then a browser voice only if the phone has one
 * for this language, otherwise a short toast. Tap again to stop. Leaving the screen stops it.
 */
export function ListenButton({ text, id, lang: forced, small, className }: { text: string; id?: string; lang?: Lang; small?: boolean; className?: string }) {
  const { lang: uiLang, s } = useLang();
  const lang = forced ?? uiLang;
  const key = useId();
  const on = useSyncExternalStore(subscribe, () => playingKey() === key, () => false);
  // Unmount (navigating away) or a change of text or language stops this button's playback.
  useEffect(() => () => { if (playingKey() === key) stopAudio(); }, [key, text, lang]);
  const toast = useToast();
  const onClick = async () => {
    if (on) return stopAudio();
    if ((await play({ key, text, lang, id })) === 'none') toast(s.audioSoon);
  };
  const Icon = on ? Square : Volume2;
  return (
    <button type="button" onClick={onClick} aria-label={on ? s.stopListen : s.listen} aria-pressed={on}
      className={cx('rounded-full border flex items-center justify-center shrink-0', small ? 'w-9 h-9' : 'w-11 h-11',
        on ? 'bg-ink text-white border-ink' : 'bg-white border-line2', className)}>
      <Icon size={small ? 16 : 20} strokeWidth={1.8} aria-hidden />
    </button>
  );
}

export { stop as stopAudio } from '../lib/audio.ts';
