import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Star } from 'lucide-react';
import { Btn, ListenButton, LangSwitch, cx } from '../../components/ui.tsx';
import { NavContext } from '../../app/nav.ts';
import { LEVELS, TOPICS, type TopicKey } from '../../lib/content.ts';
import { getKV, setKV } from '../../lib/db.ts';
import { fill, useLang, type Strings } from '../../lib/i18n/index.ts';
import { Celebration } from './Celebration.tsx';

type View = { v: 'path' } | { v: 'level'; n: number } | { v: 'final' } | { v: 'topic'; k: TopicKey };
const TOPIC_LABEL: Record<TopicKey, keyof Strings> = { signs: 'tpSigns', friend: 'tpFriend', plan: 'tpPlan', online: 'tpOnline', rights: 'tpRights' };
const ALIGN = ['self-start', 'self-center', 'self-end', 'self-center', 'self-start'];

/** Awareness game. Progress (not sensitive) is kept on the device. Also reachable from the weather page. */
export function LearnGame({ inApp, registerBack }: { inApp?: boolean; registerBack?: (fn: (() => boolean) | null) => void }) {
  const { s, L } = useLang();
  const nav = useContext(NavContext);
  const [done, setDone] = useState(0);
  const [view, setView] = useState<View>({ v: 'path' });
  const [hist, setHist] = useState<View[]>([]);

  useEffect(() => { void getKV<number>('learn').then((n) => setDone(n ?? 0)); }, []);
  const saveDone = (n: number) => { setDone(n); void setKV('learn', n); };
  const open = (next: View) => { setHist((h) => [...h, view]); setView(next); window.scrollTo(0, 0); };
  const goBack = useCallback((): boolean => {
    if (!hist.length) return false;
    setView(hist[hist.length - 1]);
    setHist(hist.slice(0, -1));
    return true;
  }, [hist]);

  useEffect(() => {
    const set = inApp && nav ? nav.setBackOverride : registerBack;
    if (!set) return;
    set(goBack);
    return () => set(null);
  }, [inApp, nav, registerBack, goBack]);

  const body = (() => {
    if (view.v === 'level') {
      return <LevelPlay key={view.n} n={view.n} onComplete={() => saveDone(Math.max(done, view.n))}
        onNext={() => { if (view.n >= 5) { setHist([{ v: 'path' }]); setView({ v: 'final' }); } else setView({ v: 'level', n: view.n + 1 }); }} />;
    }
    if (view.v === 'final') {
      return <Celebration onTopic={(k) => open({ v: 'topic', k })} onPlayAgain={() => { saveDone(0); setHist([]); setView({ v: 'path' }); }} />;
    }
    if (view.v === 'topic') {
      return (
        <div className="col animate-up py-6 flex flex-col gap-3">
          <h2 className="m-0 text-[26px] font-bold">{s[TOPIC_LABEL[view.k]]}</h2>
          {TOPICS[view.k][L].map(([title, text], i) => (
            <div key={i} className="flex gap-3.5 p-4 rounded-[18px] bg-white border border-line">
              <span className="shrink-0 w-[30px] h-[30px] rounded-full bg-ink text-white text-[14px] font-bold flex items-center justify-center">{i + 1}</span>
              <div className="flex flex-col gap-1"><span className="text-[17px] font-bold">{title}</span><span className="text-[15px] leading-normal text-[#3F3B37]">{text}</span></div>
            </div>
          ))}
          {view.k === 'rights' && <div className="text-[12px] text-muted leading-normal p-3 border border-dashed border-line2 rounded-[14px]">Draft: our legal lead writes and checks this page from current Ethiopian law before launch.</div>}
        </div>
      );
    }
    return (
      <div className="col animate-up py-6 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-3"><h2 className="m-0 text-[28px] font-bold">{s.learn}</h2><ListenButton screen="learn" /></div>
        <p className="m-0 text-[16px] text-muted leading-normal">{s.lgSub}</p>
        <div className="flex flex-col py-1.5 max-w-[420px] w-full mx-auto">
          {LEVELS.map((lv, i) => {
            const n = i + 1; const isDone = n <= done; const isOpen = n === done + 1; const lock = !isDone && !isOpen;
            return (
              <div key={n} className="flex flex-col">
                <button type="button" disabled={lock} onClick={() => open({ v: 'level', n })} aria-label={`${s.level} ${n}`}
                  className={cx('w-[236px] min-h-[76px] rounded-[22px] flex items-center gap-3 px-3.5 text-left', ALIGN[i],
                    isOpen ? 'bg-accent text-white border-0' : 'bg-white border border-line', lock ? 'text-[#8A857F]' : !isOpen && 'text-ink')}>
                  <span className={cx('shrink-0 w-11 h-11 rounded-full flex items-center justify-center text-[18px] font-bold',
                    isOpen ? 'bg-white/20 text-white' : isDone ? 'bg-ink text-white' : 'bg-soft text-[#8A857F]')}>{n}</span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[12px] opacity-85">{s.level} {n} · {isDone ? s.doneL : lock ? s.locked : s.playL}</span>
                    <span className="text-[16px] font-bold leading-tight">{lv.name[L]}</span>
                  </span>
                </button>
                {i < 4 && <div className="w-0.5 h-[22px] bg-line2 self-center" aria-hidden />}
              </div>
            );
          })}
        </div>
        {done >= 5 && <Btn variant="accent" onClick={() => open({ v: 'final' })}>{s.myCert}</Btn>}
        {import.meta.env.VITE_DEMO_HINTS === '1' && done < 5 && (
          <button type="button" onClick={() => { saveDone(5); open({ v: 'final' }); }} className="min-h-11 rounded-[14px] border border-dashed border-line2 bg-transparent text-muted text-[13px]">Demo: skip to the celebration</button>
        )}
      </div>
    );
  })();

  return body;
}

function LevelPlay({ n, onComplete, onNext }: { n: number; onComplete: () => void; onNext: () => void }) {
  const { s, L } = useLang();
  const lv = LEVELS[n - 1];
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [complete, setComplete] = useState(false);
  const q = lv.qs[qi];
  const right = picked !== null && picked === q.c;
  const kicker = `${s.level} ${n} · ${lv.name[L]}`;

  if (complete) {
    return (
      <div className="col animate-up flex-1 py-6 flex flex-col justify-between gap-4">
        <div className="animate-pop flex flex-col items-center gap-3.5 pt-10 text-center">
          <div className="flex gap-2" aria-hidden>{[1, 2, 3].map((i) => <Star key={i} size={44} fill="#C2410C" stroke="#C2410C" strokeWidth={1.5} />)}</div>
          <div className="text-[28px] font-bold">{fill(s.lvDone, { n })}</div>
          <div className="text-[16px] text-muted">{kicker}</div>
        </div>
        <Btn variant="accent" big className="text-[18px]" onClick={onNext}>{n >= 5 ? s.seeCert : s.nextLevel}</Btn>
      </div>
    );
  }

  return (
    <div className="col animate-up flex-1 py-6 flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-3.5">
        <div className="flex justify-between items-center"><span className="text-[14px] font-semibold text-accent">{kicker}</span><span className="text-[14px] text-muted">{qi + 1} / {lv.qs.length}</span></div>
        <div className="h-1.5 rounded bg-[#ECE8E2] overflow-hidden"><div className="h-1.5 bg-accent rounded transition-[width]" style={{ width: `${Math.round(((qi + (right ? 1 : 0)) / lv.qs.length) * 100)}%` }} /></div>
        <h2 className="mt-1.5 mb-0 text-[24px] leading-snug font-bold">{q.q[L]}</h2>
        {q.opts.map((o, i) => {
          const chosen = picked === i; const ok = chosen && i === q.c; const bad = chosen && i !== q.c;
          return (
            <button key={i} type="button" onClick={() => { if (!right) setPicked(i); }}
              className={cx('min-h-16 rounded-[18px] border-2 text-[17px] font-semibold text-left px-[18px] py-2.5 leading-snug',
                ok ? 'bg-ink text-white border-ink' : bad ? 'bg-accent-soft text-ink border-accent' : 'bg-white text-ink border-line')}>
              {o[L]}
            </button>
          );
        })}
        {picked !== null && (
          <div role="status" className={cx('animate-pop px-4 py-3.5 rounded-2xl text-[15px] leading-normal', right ? 'bg-chip' : 'bg-accent-soft')}>
            <b>{right ? s.correct : s.wrong}</b> {right ? q.e[L] : ''}
          </div>
        )}
      </div>
      {right && (
        <Btn variant="dark" big className="text-[18px]" onClick={() => {
          if (qi + 1 < lv.qs.length) { setQi(qi + 1); setPicked(null); return; }
          onComplete(); setComplete(true);
        }}>{s.next}</Btn>
      )}
    </div>
  );
}

/** /learn — the same game without the secret code. Nothing here reveals the private app. */
export function PublicLearn() {
  const { s } = useLang();
  const navigate = useNavigate();
  const inner = useRef<(() => boolean) | null>(null);
  const register = useCallback((fn: (() => boolean) | null) => { inner.current = fn; }, []);
  useEffect(() => { document.title = 'Weather'; }, []);
  return (
    <div className="min-h-full flex flex-col bg-bg">
      <header className="col flex-none h-[60px] flex items-center justify-between border-b border-[#ECE8E2]">
        <button type="button" onClick={() => { if (!inner.current?.()) navigate('/', { replace: true }); }} className="h-11 px-2.5 bg-transparent border-0 text-[16px] font-medium flex items-center gap-1">
          <ChevronLeft size={22} aria-hidden />{s.back}
        </button>
        <LangSwitch />
      </header>
      <LearnGame registerBack={register} />
    </div>
  );
}
