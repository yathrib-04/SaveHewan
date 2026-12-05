import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Check, ChevronLeft, Lock, Play } from 'lucide-react';
import { BottomBar, Btn, ListenButton, LangSwitch, QuizOption, ScreenHead, cx, ico, type QuizState } from '../../components/ui.tsx';
import { NavContext } from '../../app/nav.ts';
import { LEVELS, type TopicKey } from '../../lib/content.ts';
import { getKV, setKV } from '../../lib/db.ts';
import { fill, useLang } from '../../lib/i18n/index.ts';
import { CardDeck, TopicList } from './CardDeck.tsx';
import { Celebration } from './Celebration.tsx';
import { LevelComplete } from './LevelComplete.tsx';
import { ALL_LEVELS, canOpenLevel, hasCertificate, normaliseLevels } from './progress.ts';
import { DEMO } from '../../lib/demo.ts';

type View = { v: 'path' } | { v: 'level'; n: number } | { v: 'final' } | { v: 'topic'; k: TopicKey };
/** Winding path geometry: one row per level, node centres alternate between these x positions (% of width). */
const ROW = 112;
const NODE = 64;
const XS = [26, 74];
async function loadCompleted(): Promise<number[]> {
  const list = await getKV<number[]>('learnLevels');
  if (Array.isArray(list)) return normaliseLevels(list);
  const old = await getKV<number>('learn'); // v1 kept only "highest level done"
  return typeof old === 'number' ? ALL_LEVELS.filter((n) => n <= old) : [];
}

/** Awareness game. Progress (not sensitive) is kept on the device. Also reachable from the weather page. */
export function LearnGame({ inApp, registerBack }: { inApp?: boolean; registerBack?: (fn: (() => boolean) | null) => void }) {
  const { s } = useLang();
  const nav = useContext(NavContext);
  const [completed, setCompleted] = useState<number[]>([]);
  const [view, setView] = useState<View>({ v: 'path' });
  const [hist, setHist] = useState<View[]>([]);

  useEffect(() => { void loadCompleted().then(setCompleted); }, []);
  const saveCompleted = (list: number[]) => {
    const next = normaliseLevels(list);
    setCompleted(next); void setKV('learnLevels', next);
  };
  const certificate = hasCertificate(completed);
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
    // Guards: a locked level or the certificate can never be shown out of order, whatever set the view.
    if (view.v === 'level' && canOpenLevel(completed, view.n)) {
      const n = view.n;
      const after = [...completed, n];
      return <LevelPlay key={n} n={n} onComplete={() => saveCompleted(after)}
        onNext={() => {
          if (hasCertificate(after)) { setHist([{ v: 'path' }]); setView({ v: 'final' }); }
          else if (n < ALL_LEVELS.length && canOpenLevel(after, n + 1)) setView({ v: 'level', n: n + 1 });
          else { setHist([]); setView({ v: 'path' }); }
        }} />;
    }
    if (view.v === 'final' && certificate) {
      return <Celebration onTopic={(k) => open({ v: 'topic', k })} onPlayAgain={() => { saveCompleted([]); setHist([]); setView({ v: 'path' }); }} />;
    }
    if (view.v === 'topic') return <CardDeck key={view.k} topic={view.k} onDone={goBack} />;
    return (
      <div className="col animate-up py-6 flex flex-col gap-3">
        <ScreenHead title={s.learn} sub={s.lgSub} listenId="learn" listen={`${s.learn}. ${s.lgSub}`} />
        <LevelPath completed={completed} onOpen={(n) => open({ v: 'level', n })} />
        {certificate && <Btn variant="accent" big className="flex items-center justify-center gap-2" onClick={() => open({ v: 'final' })}><Award {...ico()} />{s.myCert}</Btn>}
        {DEMO && !certificate && (
          <button type="button" onClick={() => { saveCompleted(ALL_LEVELS); open({ v: 'final' }); }} className="min-h-12 rounded-2xl border-[1.5px] border-dashed border-field bg-transparent text-ink-soft text-[14px]">Demo: mark all 5 levels done</button>
        )}
        {/* Safety information is never locked behind the game: the decks are open from the start too. */}
        <div className="mt-2"><TopicList title={s.digDeeper} onTopic={(k) => open({ v: 'topic', k })} /></div>
      </div>
    );
  })();

  return body;
}

/** The level map: a winding path, nodes alternating left and right, joined by a dotted line. */
function LevelPath({ completed, onOpen }: { completed: number[]; onOpen: (n: number) => void }) {
  const { s, L } = useLang();
  const h = LEVELS.length * ROW;
  const pts = LEVELS.map((_, i) => ({ x: XS[i % 2], y: i * ROW + ROW / 2 }));
  const d = pts.slice(1).reduce((acc, p, i) => {
    const a = pts[i];
    return `${acc} C ${a.x} ${a.y + ROW / 2}, ${p.x} ${p.y - ROW / 2}, ${p.x} ${p.y}`;
  }, `M ${pts[0].x} ${pts[0].y}`);
  return (
    <div className="relative w-full my-2" style={{ height: h }}>
      <svg aria-hidden focusable="false" className="absolute inset-0 w-full h-full" viewBox={`0 0 100 ${h}`} preserveAspectRatio="none">
        <path d={d} fill="none" stroke="#B5A898" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 10" vectorEffect="non-scaling-stroke" />
      </svg>
      {LEVELS.map((lv, i) => {
        const n = i + 1; const isDone = completed.includes(n); const isOpen = !isDone && canOpenLevel(completed, n); const lock = !isDone && !isOpen;
        const left = i % 2 === 0;
        const NodeIcon = isDone ? Check : lock ? Lock : Play;
        return (
          <button key={n} type="button" disabled={lock} onClick={() => onOpen(n)} aria-label={`${s.level} ${n}`}
            className={cx('group absolute flex items-center gap-3 bg-transparent border-0 p-0 rounded-full', left ? 'flex-row text-left' : 'flex-row-reverse text-right', lock && 'cursor-not-allowed')}
            style={{ top: i * ROW + (ROW - NODE) / 2, ...(left ? { left: `calc(${XS[0]}% - ${NODE / 2}px)` } : { right: `calc(${100 - XS[1]}% - ${NODE / 2}px)` }), maxWidth: `calc(${XS[1]}% + ${NODE / 2}px)` }}>
            <span className={cx('shrink-0 rounded-full flex items-center justify-center transition-transform duration-200 ease-out',
              isOpen ? 'bg-accent text-white shadow-card group-hover:scale-105' : isDone ? 'bg-ink text-white group-hover:scale-105' : 'bg-bg text-ink-soft border-2 border-dashed border-field')}
              style={{ width: NODE, height: NODE }}>
              <NodeIcon {...ico(isOpen || isDone)} size={26} />
            </span>
            <span className="flex flex-col min-w-0 bg-bg/90 rounded-lg px-1">
              <span className={cx('text-[13px] font-semibold', isOpen ? 'text-accent-ink' : 'text-ink-soft')}>{s.level} {n} · {isDone ? s.doneL : lock ? s.locked : s.playL}</span>
              <span className={cx('text-[17px] font-bold leading-tight', lock ? 'text-ink-soft' : 'text-ink')}>{lv.name[L]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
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
      <div className="col flex-1 pt-6 flex flex-col overflow-x-clip">
        <div className="flex-1"><LevelComplete title={fill(s.lvDone, { n })} kicker={kicker} /></div>
        <BottomBar><Btn variant="accent" big className="w-full text-[18px]" style={{ animation: 'up .4s ease-out 1.7s both' }} onClick={onNext}>{n >= 5 ? s.seeCert : s.nextLevel}</Btn></BottomBar>
      </div>
    );
  }

  return (
    <div className="col animate-up flex-1 pt-6 flex flex-col">
      <div className="flex-1 flex flex-col gap-3 pb-4">
        <div className="flex justify-between items-center gap-3"><span className="text-[15px] font-semibold text-accent-ink">{kicker}</span><span className="text-[15px] text-ink-soft tabular-nums">{qi + 1} / {lv.qs.length}</span></div>
        <div className="h-2 rounded-full bg-line overflow-hidden"><div className="h-2 bg-accent rounded-full transition-[width] duration-200 ease-out" style={{ width: `${Math.round(((qi + (right ? 1 : 0)) / lv.qs.length) * 100)}%` }} /></div>
        <div className="mt-1.5 flex items-start justify-between gap-3">
          <h1 className="m-0 text-[24px] sm:text-[26px] leading-snug font-bold">{q.q[L]}</h1>
          <ListenButton id={`quiz-${n}-${qi + 1}`} text={[q.q[L], ...q.opts.map((o) => o[L]), ...(picked !== null ? [q.e[L]] : [])].join('. ')} />
        </div>
        <div className="flex flex-col gap-3 mt-1">
          {q.opts.map((o, i) => {
            const chosen = picked === i;
            const state: QuizState = chosen ? (i === q.c ? 'correct' : 'wrong') : right ? 'dim' : 'idle';
            return <QuizOption key={i} badge={String.fromCharCode(65 + i)} state={state} onClick={() => { if (!right) setPicked(i); }}>{o[L]}</QuizOption>;
          })}
        </div>
        {picked !== null && (
          <div role="status" className={cx('animate-pop px-4 py-3.5 rounded-2xl border-[1.5px] text-[16px] leading-normal', right ? 'bg-surface border-ink' : 'bg-accent-tint border-accent')}>
            <b>{right ? s.correct : s.wrong}</b> {q.e[L]}
          </div>
        )}
      </div>
      {/* Pinned to the bottom of the screen: always visible, enabled once the answer is right. */}
      <BottomBar>
        <Btn variant="dark" big className="w-full text-[18px]" disabled={!right} onClick={() => {
          if (qi + 1 < lv.qs.length) { setQi(qi + 1); setPicked(null); return; }
          onComplete(); setComplete(true);
        }}>{s.next}</Btn>
      </BottomBar>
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
    <div className="min-h-[100dvh] flex flex-col bg-bg">
      <header className="col flex-none h-16 flex items-center justify-between border-b border-line">
        <button type="button" onClick={() => { if (!inner.current?.()) navigate('/', { replace: true }); }} className="min-h-12 -ml-2 pl-1 pr-3 bg-transparent border-0 rounded-full text-[17px] font-semibold flex items-center gap-1 hover:bg-surface">
          <ChevronLeft {...ico()} />{s.back}
        </button>
        <LangSwitch />
      </header>
      <main className="flex-1 flex flex-col"><LearnGame registerBack={register} /></main>
    </div>
  );
}
