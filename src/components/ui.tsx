import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AudioLines, Check, ChevronRight, Square, Volume2, X, type LucideIcon } from 'lucide-react';
import { play, playingKey, stop as stopAudio, subscribe } from '../lib/audio.ts';
import { LANGS, useLang, type Lang } from '../lib/i18n/index.ts';
import { TibebBorder } from './Tibeb.tsx';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/*
 * The design system. Every screen is built from these pieces, so there are no copy-pasted styles.
 * One Lucide outline icon set, one size and stroke; only a selected icon is filled.
 * Accent points, it does not paint: one accent-filled card per screen at most.
 */
export const ICON = { size: 22, strokeWidth: 1.75 } as const;
/** Lucide props for an icon. Selected icons get a soft fill in their own colour. */
export const ico = (filled?: boolean) => ({ ...ICON, 'aria-hidden': true as const, fill: filled ? 'currentColor' : 'none', fillOpacity: filled ? 0.18 : undefined });

type Variant = 'accent' | 'dark' | 'outline' | 'ghost';
const VARIANT: Record<Variant, string> = {
  accent: 'bg-accent text-white border-0',
  dark: 'bg-ink text-white border-0',
  outline: 'bg-surface text-ink border-[1.5px] border-line hover:border-accent hover:bg-accent-tint',
  ghost: 'bg-transparent text-ink border-0 underline underline-offset-4',
};
const MOTION = 'transition-[background-color,border-color,transform] duration-200 ease-out';

export function Btn({ variant = 'outline', big, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; big?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx('rounded-2xl font-bold text-[17px] px-5 disabled:bg-line disabled:text-ink-soft disabled:border-line', MOTION,
        big ? 'min-h-16' : 'min-h-14', VARIANT[variant], className)}
    />
  );
}

/** A round accent-tint badge holding one accent icon (cards, chips, list rows). */
export function IconBadge({ icon: Icon, size = 40, tone = 'tint', filled }: { icon: LucideIcon; size?: number; tone?: 'tint' | 'onAccent' | 'muted' | 'ink'; filled?: boolean }) {
  const T = { tint: 'bg-accent-tint text-accent-ink', onAccent: 'bg-white/15 text-white', muted: 'bg-bg text-ink-soft', ink: 'bg-ink text-white' }[tone];
  return (
    <span className={cx('shrink-0 rounded-full flex items-center justify-center', T)} style={{ width: size, height: size }}>
      <Icon {...ico(filled)} />
    </span>
  );
}

/**
 * The main tappable row: icon badge, bold title, one-line subtitle, chevron.
 * `primary` = accent-filled (one per screen). `trim` adds the Tibeb corner (the 3 home cards only).
 */
export function ActionCard({ icon, title, sub, onClick, primary, trim, size = 'md', right, className, ...rest }:
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> & { icon: LucideIcon; title: ReactNode; sub?: ReactNode; primary?: boolean; trim?: boolean; size?: 'md' | 'lg'; right?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...rest}
      className={cx('relative overflow-hidden w-full rounded-2xl text-left flex items-center gap-3.5 px-4 py-3', MOTION,
        size === 'lg' ? 'min-h-20' : 'min-h-16',
        primary ? 'bg-accent text-white border-0 shadow-card' : 'bg-surface text-ink border-[1.5px] border-line hover:border-accent hover:bg-accent-tint',
        className)}
    >
      <IconBadge icon={icon} tone={primary ? 'onAccent' : 'tint'} size={size === 'lg' ? 44 : 40} />
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="text-[18px] font-semibold leading-snug">{title}</span>
        {sub && <span className={cx('text-[14px] leading-snug mt-0.5', primary ? 'text-white' : 'text-ink-soft')}>{sub}</span>}
      </span>
      {right ?? <ChevronRight {...ico()} className={cx('shrink-0', primary ? 'text-white' : 'text-ink-soft')} />}
      {trim && <TibebBorder variant="corner" height={40} className="absolute top-0 right-0" />}
    </button>
  );
}

/** A square-ish tile: icon above a short label. `on` makes it a toggle (Story steps). */
export function IconTile({ icon: Icon, on, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; on?: boolean }) {
  return (
    <button
      type="button"
      {...(on !== undefined && { 'aria-pressed': on })}
      {...rest}
      className={cx('min-h-20 rounded-2xl border-[1.5px] flex flex-col items-center justify-center gap-1.5 p-2 text-center text-[14px] font-semibold leading-tight', MOTION,
        on ? 'bg-accent-tint border-accent text-accent-ink' : 'bg-surface border-line text-ink hover:border-accent hover:bg-accent-tint',
        className)}
    >
      <Icon {...ico(on)} className={on ? 'text-accent-ink' : 'text-accent'} />
      <span>{children}</span>
    </button>
  );
}

/** Selectable option (answers, filters). Selected = accent border on tint. */
export function Option({ on, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      {...rest}
      className={cx(
        'min-h-14 rounded-2xl border-[1.5px] text-[17px] font-semibold text-left px-4', MOTION,
        on ? 'bg-accent-tint text-accent-ink border-accent' : 'bg-surface text-ink border-line hover:border-accent',
        className,
      )}
    />
  );
}

/** A 48px chip with an icon and a label (Hewan starters, safe-place types). */
export function Chip({ icon: Icon, on, primary, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; on?: boolean; primary?: boolean }) {
  return (
    <button
      type="button"
      {...(on !== undefined && { 'aria-pressed': on })}
      {...rest}
      className={cx('min-h-12 rounded-2xl border-[1.5px] px-3.5 py-2 flex items-center gap-2 text-left text-[15px] font-semibold leading-tight', MOTION,
        primary ? 'bg-accent border-accent text-white' : on ? 'bg-accent-tint border-accent text-accent-ink' : 'bg-surface border-line text-ink hover:border-accent hover:bg-accent-tint',
        className)}
    >
      <Icon {...ico(on)} className={cx('shrink-0', primary ? 'text-white' : on ? 'text-accent-ink' : 'text-accent')} />
      <span className="min-w-0">{children}</span>
    </button>
  );
}

export type QuizState = 'idle' | 'correct' | 'wrong' | 'dim';
/** Quiz answer: letter badge; correct = ink fill + check, wrong = tint + accent border + X. */
export function QuizOption({ badge, state = 'idle', className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { badge: ReactNode; state?: QuizState }) {
  const S: Record<QuizState, string> = {
    idle: 'bg-surface text-ink border-line hover:border-accent hover:bg-accent-tint',
    correct: 'bg-ink text-white border-ink',
    wrong: 'bg-accent-tint text-ink border-accent',
    dim: 'bg-surface text-ink-soft border-line',
  };
  const B: Record<QuizState, string> = {
    idle: 'bg-accent-tint text-accent-ink',
    correct: 'bg-white text-ink',
    wrong: 'bg-accent text-white',
    dim: 'bg-bg text-ink-soft',
  };
  return (
    <button type="button" {...rest}
      className={cx('min-h-16 w-full rounded-2xl border-[1.5px] px-4 py-3 flex items-center gap-3.5 text-left text-[17px] font-semibold leading-snug disabled:cursor-default', MOTION, S[state], className)}>
      <span className={cx('shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-[16px] font-bold', B[state])}>
        {state === 'correct' ? <Check {...ico()} strokeWidth={2.25} /> : state === 'wrong' ? <X {...ico()} strokeWidth={2.25} /> : badge}
      </span>
      <span className="flex-1 min-w-0">{children}</span>
    </button>
  );
}

export function Page({ children, className, center }: { children: ReactNode; className?: string; center?: boolean }) {
  return <div className={cx('col animate-up flex-1 flex flex-col py-6 gap-3', center && 'justify-center', className)}>{children}</div>;
}

/** The screen's one h1. */
export function Title({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cx('m-0 text-[28px] sm:text-[30px] leading-[1.2] font-bold tracking-[-0.01em]', className)}>{children}</h1>;
}

/** Screen title with its Listen pill on the right. */
export function ScreenHead({ title, sub, listen, listenId }: { title: ReactNode; sub?: ReactNode; listen?: string; listenId?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start justify-between gap-3">
        <Title>{title}</Title>
        {listen && <ListenButton id={listenId} text={listen} className="mt-1" />}
      </div>
      {sub && <Muted>{sub}</Muted>}
    </div>
  );
}

export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('m-0 text-[16px] leading-normal text-ink-soft', className)}>{children}</p>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-2xl bg-surface border-[1.5px] border-line p-4', className)}>{children}</div>;
}

/** Small uppercase label above a group of cards. */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('text-[13px] font-semibold tracking-[0.06em] uppercase text-ink-soft mt-2', className)}>{children}</div>;
}

/** Text input / select styling (3:1 border so the field edge is visible). */
export const field = 'w-full min-h-14 rounded-2xl border-[1.5px] border-field bg-surface px-4 text-[17px] text-ink placeholder:text-ink-soft focus:border-accent focus-visible:outline-offset-0';

/** The main action, pinned at the bottom of a 100dvh screen, inside the 520 column, above the safe area. */
export function BottomBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('sticky bottom-0 z-10 mt-auto pt-3 bg-bg pb-[max(16px,env(safe-area-inset-bottom))]', className)}>
      <div className="flex gap-2.5">{children}</div>
    </div>
  );
}

/** A short status line in a card (offline, "Needs internet"). `warn` = accent border on tint. */
export function Notice({ icon: Icon, warn, children }: { icon: LucideIcon; warn?: boolean; children: ReactNode }) {
  return (
    <div role="status" className={cx('p-3.5 rounded-2xl border-[1.5px] text-[16px] font-semibold leading-snug flex items-start gap-2.5',
      warn ? 'bg-accent-tint border-accent text-accent-ink' : 'bg-surface border-line text-ink')}>
      <Icon {...ico()} className={cx('shrink-0', warn ? 'text-accent-ink' : 'text-ink-soft')} />{children}
    </div>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return <div className="text-[13px] text-ink-soft leading-normal p-3 border border-dashed border-field rounded-xl bg-surface">{children}</div>;
}

/** Bottom sheet: 520 wide at most; put the main action first. */
export function Sheet({ children, onClose, closeLabel }: { children: ReactNode; onClose: () => void; closeLabel: string }) {
  return (
    <div className="fixed inset-0 z-20 bg-[rgba(28,25,23,.45)] flex items-end" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="animate-up w-full max-w-[520px] mx-auto bg-bg rounded-t-[24px] px-4 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] flex flex-col gap-3 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <span aria-hidden className="self-center w-10 h-1 rounded-full bg-line mb-2" />
        {children}
        <button type="button" onClick={onClose} className="min-h-12 text-ink-soft text-[16px] font-semibold bg-transparent border-0 rounded-2xl">{closeLabel}</button>
      </div>
    </div>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  const labels: Record<Lang, [string, string]> = { am: ['አማ', 'Amharic'], om: ['Oro', 'Afaan Oromoo'], en: ['EN', 'English'] };
  return (
    <div className="flex shrink-0 bg-surface border-[1.5px] border-line rounded-full p-[2px]" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-label={labels[l][1]}
          aria-pressed={lang === l}
          className={cx('h-10 min-w-10 px-1.5 rounded-full text-[14px] font-semibold border-0', MOTION, lang === l ? 'bg-ink text-white' : 'bg-transparent text-ink-soft hover:text-ink')}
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
        <div role="status" className="animate-up fixed z-30 bottom-[max(24px,env(safe-area-inset-bottom))] left-[max(16px,calc((100%-520px)/2))] right-[max(16px,calc((100%-520px)/2))] px-4 py-3.5 rounded-2xl bg-ink text-white text-[15px] flex items-center gap-2.5 shadow-lift">
          <Volume2 {...ico()} />
          {msg}
        </div>
      )}
    </ToastCtx.Provider>
  );
}

// ---------- listen ----------
/**
 * The one Listen pill, used on every screen, card, quiz question and Hewan reply.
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
  const Icon = on ? Square : AudioLines;
  return (
    <button type="button" onClick={onClick} aria-label={on ? s.stopListen : s.listen} aria-pressed={on}
      className={cx('shrink-0 rounded-full border-[1.5px] inline-flex items-center gap-1.5 font-semibold whitespace-nowrap', MOTION,
        small ? 'min-h-11 px-3 text-[14px]' : 'min-h-12 px-4 text-[15px]',
        on ? 'bg-ink text-white border-ink' : 'bg-surface text-accent border-accent hover:bg-accent-tint hover:text-accent-ink', className)}>
      <Icon size={small ? 18 : 20} strokeWidth={ICON.strokeWidth} aria-hidden fill={on ? 'currentColor' : 'none'} />
      <span aria-hidden>{on ? s.stopListen : s.listen}</span>
    </button>
  );
}

export { stop as stopAudio } from '../lib/audio.ts';
