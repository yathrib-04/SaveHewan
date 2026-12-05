import { useEffect, useRef, useState } from 'react';
import {
  Briefcase, Calendar, CalendarDays, CircleHelp, Hand, History, Home, Lock, MapPin, MessageCircleWarning, Mic, Play, Route, ShieldAlert,
  Smartphone, Sun, Users, Wallet, type LucideIcon,
} from 'lucide-react';
import { BottomBar, Btn, Card, IconTile, ListenButton, Title, cx, field, ico } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession, type Story, type VoiceNote } from '../../app/session.tsx';
import { b64, unb64 } from '../../lib/crypto.ts';
import { useLang, type Strings } from '../../lib/i18n/index.ts';
import { SUBCITIES } from '../../lib/sampleData.ts';
import { PLACE_KEYS, PLACE_LABEL, storyRows, TYPE_HINT, TYPE_KEYS, typeLabel, WHEN_KEYS, type PlaceKey, type TypeKey } from './storyRows.ts';

const MAX_REC_SEC = 120;
const STEPS = 5;
const PLACE_ICON: Record<PlaceKey, LucideIcon> = { home: Home, online: Smartphone, work: Briefcase, other: MapPin };
const TYPE_ICON: Record<TypeKey, LucideIcon> = {
  physical: Hand, sexual: ShieldAlert, emotional: MessageCircleWarning, economic: Wallet, harmful: Users, online: Smartphone, trafficking: Route, other: CircleHelp,
};
const WHEN_ICON: Record<(typeof WHEN_KEYS)[number], LucideIcon> = { today: Sun, week: CalendarDays, month: Calendar, earlier: History };
/** Step question with its Listen pill. */
function Question({ text, id }: { text: string; id: string }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-3">
      <h1 id={'q-' + id} className="m-0 text-[26px] sm:text-[28px] leading-[1.2] font-bold">{text}</h1>
      <ListenButton small id={id} text={text} />
    </div>
  );
}

/** "Tell your story once": 5 steps, one question each, then encrypted with her code-derived key. */
export function StoryScreen() {
  const { s } = useLang();
  const { go } = useNav();
  const { story, saveStory, api } = useSession();
  const [editing, setEditing] = useState(!story);
  const [step, setStep] = useState(1);
  const [types, setTypes] = useState<string[]>(story?.types ?? []);
  const [place, setPlace] = useState<string | null>(story?.place ?? null);
  const [when, setWhen] = useState<string | null>(story?.when ?? null);
  const [area, setArea] = useState(story?.area ?? 'Lideta');
  const [words, setWords] = useState(story?.words ?? '');
  const [voice, setVoice] = useState<VoiceNote | null>(story?.voice ?? null);
  const [saving, setSaving] = useState(false);
  const [countMe, setCountMe] = useState(false);
  const rec = useRecorder(setVoice);

  const ok = step === 1 ? types.length > 0 : step === 2 ? !!place : step === 3 ? !!when : true;
  const next = async () => {
    if (!ok) return;
    if (step < STEPS) return setStep(step + 1);
    rec.stop();
    setSaving(true);
    const saved: Story = { types, when, place, area, words: words.trim().slice(0, 4000), voice, savedAt: Date.now(), counted: story?.counted };
    await saveStory(saved);
    // Opt-in anonymous count: sub-city + types only, only if online now. Nothing is queued for later.
    if (countMe && !story?.counted && navigator.onLine) {
      const ok = await api.countStory({ subcity: area, types }).catch(() => false);
      if (ok) await saveStory({ ...saved, counted: true });
    }
    setSaving(false);
    setEditing(false);
  };

  if (!editing && story) {
    return (
      <div className="col animate-up flex-1 flex flex-col justify-between py-6 gap-4">
        <div className="animate-pop flex flex-col gap-3.5">
          <div className="self-start flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-tint text-accent-ink text-[15px] font-semibold"><Lock size={18} strokeWidth={1.75} aria-hidden />{s.storySaved}</div>
          <div className="flex items-start justify-between gap-3"><Title>{s.myStory}</Title><ListenButton id="story" text={storyRows(s, { ...story, voiceSec: story.voice?.sec ?? 0 }).map((r) => r.k + ': ' + r.v).join('. ')} className="mt-1" /></div>
          {storyRows(s, { ...story, voiceSec: story.voice?.sec ?? 0 }).map((r) => (
            <Card key={r.k} className="py-3.5 flex flex-col gap-0.5">
              <span className="text-[14px] text-ink-soft">{r.k}</span>
              <span className="text-[17px] leading-snug whitespace-pre-wrap">{r.v}</span>
            </Card>
          ))}
          {story.voice && <VoicePlayer voice={story.voice} label={s.play} />}
          <div className="text-[14px] text-ink-soft leading-normal">{s.storyLockNote}</div>
        </div>
        <div className="flex flex-col gap-2.5">
          <Btn variant="accent" onClick={() => go('share')}>{s.shareOnce}</Btn>
          <Btn className="font-semibold" onClick={() => { setStep(1); setEditing(true); }}>{s.edit}</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="col animate-up flex-1 flex flex-col pt-6 gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex gap-1.5" aria-hidden>{Array.from({ length: STEPS }, (_, i) => i + 1).map((n) => <span key={n} className={cx('flex-1 h-1.5 rounded-full transition-colors duration-200', n <= step ? 'bg-accent' : 'bg-line')} />)}</div>
        <div className="text-[15px] text-ink-soft">{s.step} {step} / {STEPS}</div>
        {step === 1 && (
          <div role="group" aria-labelledby="q-story-1">
            <Question id="story-1" text={s.s1} />
            <div className="grid grid-cols-2 gap-3">
              {TYPE_KEYS.map((k) => {
                const hint = TYPE_HINT[k];
                return (
                  <IconTile key={k} icon={TYPE_ICON[k]} on={types.includes(k)} onClick={() => setTypes(types.includes(k) ? types.filter((x) => x !== k) : [...types, k])} className="min-h-[104px] text-[15px]">
                    <span className="block">{typeLabel(s, k)}</span>
                    {hint && <span className="block mt-0.5 text-[13px] font-normal text-ink-soft leading-snug">{s[hint]}</span>}
                  </IconTile>
                );
              })}
            </div>
          </div>
        )}
        {step === 2 && (
          <div role="group" aria-labelledby="q-story-2">
            <Question id="story-2" text={s.placeQ} />
            <div className="grid grid-cols-2 gap-3">
              {PLACE_KEYS.map((k) => (
                <IconTile key={k} icon={PLACE_ICON[k]} on={place === k} onClick={() => setPlace(k)} className="min-h-[104px] text-[16px]">{s[PLACE_LABEL[k]]}</IconTile>
              ))}
            </div>
          </div>
        )}
        {step === 3 && (
          <div role="group" aria-labelledby="q-story-3">
            <Question id="story-3" text={s.whenQ} />
            <div className="grid grid-cols-2 gap-3">
              {WHEN_KEYS.map((k) => <IconTile key={k} icon={WHEN_ICON[k]} on={when === k} onClick={() => setWhen(k)} className="min-h-[104px] text-[16px]">{s[k as keyof Strings]}</IconTile>)}
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <h1 className="m-0 text-[26px] sm:text-[28px] font-bold leading-[1.2]"><label htmlFor="sarea">{s.areaQ}</label></h1>
              <ListenButton small id="story-4" text={s.areaQ + ' ' + s.areaOnly} />
            </div>
            <select id="sarea" value={area} onChange={(e) => setArea(e.target.value)} className={field}>
              {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
            <div className="text-[15px] text-ink-soft leading-normal flex items-start gap-2"><MapPin size={18} strokeWidth={1.75} aria-hidden className="shrink-0 mt-0.5" />{s.areaOnly}</div>
          </div>
        )}
        {step === STEPS && (
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3"><Title className="text-[26px] sm:text-[28px]">{s.s4}</Title><ListenButton small id="story-5" text={s.s4} /></div>
            {rec.supported && (
              <button type="button" onClick={rec.recording ? rec.stop : rec.start}
                className={cx('min-h-16 rounded-2xl border-[1.5px] text-[17px] font-bold flex items-center justify-center gap-2.5 transition-colors duration-200', rec.recording ? 'animate-pulse-soft bg-accent text-white border-accent' : 'bg-surface text-ink border-line hover:border-accent hover:bg-accent-tint')}>
                <Mic {...ico(rec.recording)} />
                {rec.recording ? `${s.recStop} · ${rec.sec}s` : voice ? `${s.recDone} · ${voice.sec}s` : s.recStart}
              </button>
            )}
            <textarea aria-label={s.s4} value={words} onChange={(e) => setWords(e.target.value)} placeholder={s.wordsPh} rows={4} maxLength={4000}
              className={cx(field, 'py-3.5 leading-normal resize-none')} />
            {!story?.counted && (
              <label className="flex gap-3 items-start p-4 rounded-2xl bg-surface border-[1.5px] border-line cursor-pointer">
                <input type="checkbox" checked={countMe} onChange={(e) => setCountMe(e.target.checked)} className="mt-1 w-6 h-6 accent-[#C84B11] shrink-0" />
                <span className="flex flex-col gap-1"><span className="text-[16px] font-semibold leading-snug">{s.countMe}</span><span className="text-[14px] text-ink-soft leading-normal">{s.countMeSub}</span></span>
              </label>
            )}
          </div>
        )}
      </div>
      <BottomBar>
        {step > 1 && <Btn className="flex-1 font-semibold" onClick={() => setStep(step - 1)}>{s.back}</Btn>}
        <Btn variant="accent" className="flex-[2]" disabled={!ok || saving} onClick={next}>{step === STEPS ? s.lockStory : s.next}</Btn>
      </BottomBar>
    </div>
  );
}

function useRecorder(onDone: (v: VoiceNote) => void) {
  const [recording, setRecording] = useState(false);
  const [sec, setSec] = useState(0);
  const mr = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia;

  const stop = () => {
    clearInterval(timer.current);
    if (mr.current && mr.current.state !== 'inactive') mr.current.stop();
    setRecording(false);
  };
  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      const t0 = Date.now();
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' });
        onDone({ sec: Math.round((Date.now() - t0) / 1000), mime: blob.type, data: b64(await blob.arrayBuffer()) });
      };
      mr.current = r;
      r.start();
      setSec(0); setRecording(true);
      timer.current = setInterval(() => setSec((x) => { if (x + 1 >= MAX_REC_SEC) stop(); return x + 1; }), 1000);
    } catch { setRecording(false); }
  };
  // Leaving the screen (or Quick exit) stops the microphone.
  useEffect(() => () => { clearInterval(timer.current); if (mr.current && mr.current.state !== 'inactive') { mr.current.onstop = null; mr.current.stop(); mr.current.stream.getTracks().forEach((t) => t.stop()); } }, []);
  return { supported, recording, sec, start, stop };
}

function VoicePlayer({ voice, label }: { voice: VoiceNote; label: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  if (url) return <audio controls autoPlay src={url} className="w-full" />;
  return (
    <button type="button" onClick={() => setUrl(URL.createObjectURL(new Blob([unb64(voice.data)], { type: voice.mime })))} className="min-h-12 rounded-2xl border-[1.5px] border-line bg-surface flex items-center justify-center gap-2 font-semibold hover:border-accent">
      <Play {...ico()} />{label} · {voice.sec}s
    </button>
  );
}
