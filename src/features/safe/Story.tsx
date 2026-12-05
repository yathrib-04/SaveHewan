import { useEffect, useRef, useState } from 'react';
import { Briefcase, Home, Lock, MapPin, Mic, Play, Smartphone, type LucideIcon } from 'lucide-react';
import { Btn, Option, cx } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession, type Story, type VoiceNote } from '../../app/session.tsx';
import { b64, unb64 } from '../../lib/crypto.ts';
import { useLang, type Strings } from '../../lib/i18n/index.ts';
import { SUBCITIES } from '../../lib/sampleData.ts';
import { PLACE_KEYS, PLACE_LABEL, storyRows, TYPE_HINT, TYPE_KEYS, typeLabel, WHEN_KEYS, type PlaceKey } from './storyRows.ts';

const MAX_REC_SEC = 120;
const STEPS = 5;
const PLACE_ICON: Record<PlaceKey, LucideIcon> = { home: Home, online: Smartphone, work: Briefcase, other: MapPin };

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
          <div className="flex items-center gap-2.5 text-[15px] font-semibold"><Lock size={20} className="text-accent" aria-hidden />{s.storySaved}</div>
          <h2 className="m-0 text-[26px] font-bold">{s.myStory}</h2>
          {storyRows(s, { ...story, voiceSec: story.voice?.sec ?? 0 }).map((r) => (
            <div key={r.k} className="px-4 py-3.5 rounded-2xl bg-white border border-line flex flex-col gap-[3px]">
              <span className="text-[13px] text-muted">{r.k}</span>
              <span className="text-[16px] leading-snug whitespace-pre-wrap">{r.v}</span>
            </div>
          ))}
          {story.voice && <VoicePlayer voice={story.voice} label={s.play} />}
          <div className="text-[13px] text-muted leading-normal">{s.storyLockNote}</div>
        </div>
        <div className="flex flex-col gap-2.5">
          <Btn variant="accent" onClick={() => go('share')}>{s.shareOnce}</Btn>
          <Btn className="text-[16px] font-semibold min-h-[52px]" onClick={() => { setStep(1); setEditing(true); }}>{s.edit}</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="col animate-up flex-1 flex flex-col justify-between py-6 gap-4">
      <div className="flex flex-col gap-3.5">
        <div className="flex gap-1.5" aria-hidden>{Array.from({ length: STEPS }, (_, i) => i + 1).map((n) => <span key={n} className={cx('flex-1 h-[5px] rounded', n <= step ? 'bg-accent' : 'bg-line')} />)}</div>
        <div className="text-[14px] text-muted">{s.step} {step} / {STEPS}</div>
        {step === 1 && (
          <fieldset className="flex flex-col gap-3 border-0 p-0 m-0">
            <legend className="text-[26px] font-bold leading-snug mb-3">{s.s1}</legend>
            {TYPE_KEYS.map((k) => {
              const hint = TYPE_HINT[k];
              return (
                <Option key={k} on={types.includes(k)} onClick={() => setTypes(types.includes(k) ? types.filter((x) => x !== k) : [...types, k])} className="py-2.5">
                  <span className="block leading-snug">{typeLabel(s, k)}</span>
                  {hint && <span className="block text-[14px] font-normal text-muted leading-snug">{s[hint]}</span>}
                </Option>
              );
            })}
          </fieldset>
        )}
        {step === 2 && (
          <fieldset className="border-0 p-0 m-0">
            <legend className="text-[26px] font-bold leading-snug mb-3">{s.placeQ}</legend>
            <div className="grid grid-cols-2 gap-3">
              {PLACE_KEYS.map((k) => {
                const Icon = PLACE_ICON[k];
                return (
                  <Option key={k} on={place === k} onClick={() => setPlace(k)} className="min-h-[104px] flex flex-col items-center justify-center gap-2 px-2 leading-snug">
                    <Icon size={30} strokeWidth={1.7} aria-hidden /><span className="block w-full text-center">{s[PLACE_LABEL[k]]}</span>
                  </Option>
                );
              })}
            </div>
          </fieldset>
        )}
        {step === 3 && (
          <fieldset className="flex flex-col gap-3 border-0 p-0 m-0">
            <legend className="text-[26px] font-bold mb-3">{s.whenQ}</legend>
            {WHEN_KEYS.map((k) => <Option key={k} on={when === k} onClick={() => setWhen(k)}>{s[k as keyof Strings]}</Option>)}
          </fieldset>
        )}
        {step === 4 && (
          <div className="flex flex-col gap-3">
            <label htmlFor="sarea" className="text-[26px] font-bold leading-snug">{s.areaQ}</label>
            <select id="sarea" value={area} onChange={(e) => setArea(e.target.value)} className="h-[58px] px-3.5 rounded-[18px] border border-line2 bg-white text-[17px]">
              {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
            <div className="text-[14px] text-muted leading-normal">{s.areaOnly}</div>
          </div>
        )}
        {step === STEPS && (
          <div className="flex flex-col gap-3">
            <h2 className="m-0 text-[24px] font-bold leading-snug">{s.s4}</h2>
            {rec.supported && (
              <button type="button" onClick={rec.recording ? rec.stop : rec.start}
                className={cx('min-h-16 rounded-[20px] border text-[17px] font-bold flex items-center justify-center gap-2.5', rec.recording ? 'bg-accent text-white border-accent' : 'bg-white text-ink border-line2')}>
                <Mic size={22} strokeWidth={1.8} aria-hidden />
                {rec.recording ? `${s.recStop} · ${rec.sec}s` : voice ? `${s.recDone} · ${voice.sec}s` : s.recStart}
              </button>
            )}
            <textarea aria-label={s.s4} value={words} onChange={(e) => setWords(e.target.value)} placeholder={s.wordsPh} rows={4} maxLength={4000}
              className="px-4 py-3.5 rounded-[18px] border border-line2 bg-white text-[16px] leading-normal resize-none" />
            {!story?.counted && (
              <label className="flex gap-3 items-start p-3.5 rounded-[18px] bg-white border border-line cursor-pointer">
                <input type="checkbox" checked={countMe} onChange={(e) => setCountMe(e.target.checked)} className="mt-1 w-5 h-5 accent-[#C2410C] shrink-0" />
                <span className="flex flex-col gap-1"><span className="text-[15px] font-semibold leading-snug">{s.countMe}</span><span className="text-[13px] text-muted leading-normal">{s.countMeSub}</span></span>
              </label>
            )}
          </div>
        )}
      </div>
      <div className="flex gap-2.5">
        {step > 1 && <Btn className="flex-1 font-semibold" onClick={() => setStep(step - 1)}>{s.back}</Btn>}
        <Btn variant="accent" className={cx('flex-[2]', !ok && 'bg-[#B8B2AA]')} disabled={!ok || saving} onClick={next}>{step === STEPS ? s.lockStory : s.next}</Btn>
      </div>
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
    <button type="button" onClick={() => setUrl(URL.createObjectURL(new Blob([unb64(voice.data)], { type: voice.mime })))} className="min-h-12 rounded-2xl border border-line2 bg-white flex items-center justify-center gap-2 font-semibold">
      <Play size={18} aria-hidden />{label} · {voice.sec}s
    </button>
  );
}
