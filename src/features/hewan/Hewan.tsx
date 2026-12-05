import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowUp, Briefcase, Camera, Check, FileText, Hand, HeartHandshake, Lock, MapPin, Phone, PhoneIncoming,
  ScanSearch, ShieldAlert, ShieldCheck, Smartphone, UserRound, X, type LucideIcon,
} from 'lucide-react';
import { Chip, ListenButton, cx, ico } from '../../components/ui.tsx';
import { TibebBorder } from '../../components/Tibeb.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import {
  CHIPS, MAX_CHARS, MAX_TURNS, SUPPORT_CHIPS, cleanReply, detectCrisis, scrub, type ChipKey, type Crisis, type Intent, type Turn,
} from '../../../supabase/functions/_shared/hewanCore.ts';
import { fill, useLang, type Strings } from '../../lib/i18n/index.ts';

type Act = ChipKey | 'yes' | 'no' | 'stop';
type Tone = 'danger' | 'support';
/** clip = id of a recorded clip for a vetted answer (/audio/{lang}/hewan-{key}.mp3). AI replies have none. */
interface Msg { id: number; me: boolean; text: string; scrubbed?: boolean; acts: Act[]; tone?: Tone; clip?: string }

const CHIP_LABEL: Record<Act, keyof Strings> = {
  abuse: 'chAbuse', proof: 'chProof', where: 'chWhere', report: 'chReport', person: 'chPerson', online: 'chOnline', assault: 'chAssault',
  rebuild: 'chRebuild', finder: 'actFinder', finderWork: 'actFinderWork', safe: 'actSafe',
  alert: 'silentAlert', c991: 'call991', c7711: 'call7711', yes: 'yes', no: 'no', stop: 'stop', callback: 'askCall',
};
/** One outline icon per chip, so every choice can be recognised without reading. */
const CHIP_ICON: Record<Act, LucideIcon> = {
  abuse: ScanSearch, proof: Camera, where: MapPin, report: FileText, person: UserRound, online: Smartphone, assault: ShieldAlert,
  rebuild: Briefcase, finder: MapPin, finderWork: Briefcase, safe: Lock,
  alert: ShieldAlert, c991: Phone, c7711: Phone, yes: Check, no: X, stop: Hand, callback: PhoneIncoming,
};
const ANSWER_KEY: Record<Intent, keyof Strings> = {
  danger: 'bDanger', abuse: 'bAbuseStart2', proof: 'bProof', where: 'bWhere', report: 'bReport', person: 'bPerson',
  online: 'bOnline', assault: 'bAssault', rebuild: 'bRebuild', fallback: 'bFallback',
};
/** One yes/no question per form of abuse (aq0..aq6). "Other / not sure" is the no-answer path. */
const TYPES = ['tEconomic', 'tEmotional', 'tPhysical', 'tSexual', 'tOnline', 'tHarmful', 'tTrafficking'] as const;
let nextId = 1;

/**
 * Hewan. Chat lives only in this component's memory: nothing is stored, and Quick exit, auto-lock,
 * a refresh or the decoy code all start it fresh. The starter chips give vetted, pre-written answers
 * (no AI). Only free text goes to the server's AI, and only after the crisis check here on the phone.
 */
export function Hewan() {
  const { s, lang } = useLang();
  const { go, openCall } = useNav();
  const { api, hewanSession } = useSession();
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: nextId++, me: false, text: s.bIntroAi, acts: CHIPS.fallback }]);
  /** Free-text turns sent to the AI as context. Memory only. Crisis messages are never added. */
  const aiTurns = useRef<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [abuseI, setAbuseI] = useState(-1);
  const [abuseYes, setAbuseYes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs.length]);

  const me = (text: string, scrubbed = false): Msg => ({ id: nextId++, me: true, text, scrubbed, acts: [] });
  const bot = (text: string, acts: Act[] = [], tone?: Tone, clip?: string): Msg => ({ id: nextId++, me: false, text, acts, tone, clip });
  const push = (...m: Msg[]) => setMsgs((x) => [...x, ...m]);
  const abuseQ = (i: number) => bot(s[`aq${i}` as keyof Strings], ['yes', 'no', 'stop']);

  const reply = (intent: Intent, mine: Msg, text?: string | null) => {
    if (intent === 'abuse') { setAbuseI(0); setAbuseYes([]); return push(mine, bot(s.bAbuseStart2), abuseQ(0)); }
    push(mine, bot(text ?? s[ANSWER_KEY[intent]], CHIPS[intent], intent === 'danger' ? 'danger' : undefined, text ? undefined : 'hewan-' + ANSWER_KEY[intent]));
  };
  /** Danger card first (above anything else), then the self-harm support card. No AI. */
  const crisisCards = (mine: Msg, c: Crisis) => push(
    mine,
    ...(c.violence ? [bot(s.bDanger, CHIPS.danger, 'danger')] : []),
    ...(c.selfHarm ? [bot(s.bSupport, SUPPORT_CHIPS, 'support')] : []),
  );

  const act = (k: Act) => {
    if (k === 'finder') return go('finder');
    if (k === 'finderWork') return go('finder', { need: 'work' });
    if (k === 'safe') return go('safe');
    if (k === 'alert') return go('sos');
    if (k === 'c991') return openCall('991');
    if (k === 'c7711') return openCall('7711');
    const mine = me(s[CHIP_LABEL[k]]);
    if (k === 'callback') return push(mine, bot(s.callbackOk));
    if (k === 'stop') { setAbuseI(-1); setAbuseYes([]); return push(mine, bot(s.bStopped, ['abuse', 'proof', 'where', 'person'])); }
    if (k === 'yes' || k === 'no') {
      if (abuseI < 0) return;
      const list = k === 'yes' ? [...abuseYes, TYPES[abuseI]] : abuseYes;
      if (abuseI < TYPES.length - 1) { setAbuseI(abuseI + 1); setAbuseYes(list); return push(mine, abuseQ(abuseI + 1)); }
      setAbuseI(-1); setAbuseYes([]);
      if (list.length) return push(mine, bot(fill(s.bAbuseYes, { t: list.map((t) => s[t as keyof Strings]).join(', ') }), ['safe', 'finder', 'person']));
      return push(mine, bot(s.bAbuseNo, ['person', 'abuse']));
    }
    reply(k, mine);
  };

  const send = async () => {
    const raw = draft.trim().slice(0, MAX_CHARS);
    if (!raw || busy) return;
    setDraft(''); setAbuseI(-1);
    // 1. Crisis check, here on the phone, before anything is sent. Works offline.
    const crisis = detectCrisis(raw);
    // 2. Hide personal details; the bubble shows "Number hidden before Hewan reads it".
    const { clean, scrubbed } = scrub(raw);
    const mine = me(clean, scrubbed);
    if (crisis.violence || crisis.selfHarm) return crisisCards(mine, crisis); // never sent to the AI
    if (!navigator.onLine || api.mode === 'local') return push(mine, bot(s.bOffline, CHIPS.fallback));
    // 3. Send the current conversation only (memory, never stored).
    const turns: Turn[] = [...aiTurns.current, { role: 'user' as const, text: clean }].slice(-MAX_TURNS);
    while (turns[0]?.role === 'model') turns.shift();
    setBusy(true);
    try {
      const r = await api.askHewan(turns, lang, hewanSession);
      if (r.kind === 'ai') {
        const text = cleanReply(r.text); // 4. checked again here, whatever the server sent
        if (!text) return push(mine, bot(s.bFallback, CHIPS.fallback));
        aiTurns.current = [...turns, { role: 'model', text }];
        return push(mine, bot(text, r.chips.includes('person') ? r.chips : ['person', ...r.chips])); // 5. chips
      }
      if (r.kind === 'crisis') return crisisCards(mine, r.crisis);
      if (r.kind === 'offline') return push(mine, bot(s.bOffline, CHIPS.fallback));
      if (r.kind === 'rate') return push(mine, bot(s.bRate, CHIPS.fallback));
      push(mine, bot(s.bFallback, CHIPS.fallback));
    } catch {
      push(mine, bot(s.bOffline, CHIPS.fallback)); // server unreachable
    } finally { setBusy(false); }
  };

  const last = msgs[msgs.length - 1]?.id;
  return (
    <div className="col flex-1 flex flex-col pt-4 gap-3">
      <h1 className="sr-only">{s.talkHewan}</h1>
      {/* Safety notice: the one place in the chat with a woven accent. */}
      <div className="relative overflow-hidden rounded-2xl bg-surface border-[1.5px] border-line">
        <TibebBorder variant="band" height={6} />
        <div className="flex items-start gap-3 p-3.5">
          <span className="shrink-0 w-10 h-10 rounded-full bg-accent-tint text-accent-ink flex items-center justify-center"><ShieldCheck {...ico()} /></span>
          <p className="m-0 flex-1 min-w-0 text-[15px] leading-snug text-ink">{s.hewanNoteAi}</p>
        </div>
        <div className="px-3.5 pb-3.5 -mt-1 flex justify-end"><ListenButton small id="hewan" text={s.hewanNoteAi} /></div>
      </div>
      <div aria-live="polite" className="flex flex-col gap-4">
        {msgs.map((m) => m.me ? (
          <div key={m.id} className="self-end max-w-[82%] flex flex-col items-end gap-1">
            <div className="px-4 py-3 rounded-[20px_20px_6px_20px] bg-ink text-white text-[17px] leading-normal break-words">{m.text}</div>
            {m.scrubbed && <span className="text-[13px] text-ink-soft">{s.numberHidden}</span>}
          </div>
        ) : (
          <div key={m.id} className="animate-up self-stretch flex items-start gap-2.5">
            <HewanMark />
            <div className="flex-1 min-w-0 flex flex-col items-start gap-2">
              <div className={cx('max-w-full px-4 py-3 rounded-[6px_20px_20px_20px] text-[17px] leading-normal whitespace-pre-line',
                m.tone ? 'border-2 border-accent' : 'border-[1.5px] border-line', m.tone === 'support' ? 'bg-accent-tint' : 'bg-surface')}>
                {m.tone && (
                  <span className="flex items-center gap-2 mb-1.5 text-accent-ink">
                    {m.tone === 'danger' ? <AlertTriangle {...ico()} /> : <HeartHandshake {...ico()} />}
                  </span>
                )}
                {m.text}
              </div>
              <ListenButton small text={m.text} id={m.clip} />
              {(m.id === last || m.tone) && m.acts.length > 0 && (
                <div className="w-full grid grid-cols-2 gap-2">
                  {m.acts.map((a) => (
                    <Chip key={a} icon={CHIP_ICON[a]} primary={a === 'alert' || a === 'yes'} onClick={() => act(a)}>{s[CHIP_LABEL[a]]}</Chip>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {busy && <div className="flex items-center gap-2.5"><HewanMark /><span className="text-ink-soft text-[20px] tracking-[3px]" aria-label="…">•••</span></div>}
      </div>
      <div className="flex-1" />
      {/* Pinned input, inside the 520 column, above the phone's home bar. */}
      <form className="sticky bottom-0 flex gap-2 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] bg-bg" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <input aria-label={s.typeHere} placeholder={s.typeHere} value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" maxLength={600}
          className="flex-1 min-w-0 h-14 rounded-full border-[1.5px] border-field bg-surface px-5 text-[17px] placeholder:text-ink-soft focus:border-accent focus-visible:outline-offset-0" />
        <button type="submit" aria-label="Send" className="shrink-0 w-14 h-14 rounded-full bg-accent text-white border-0 flex items-center justify-center"><ArrowUp {...ico()} /></button>
      </form>
      <div ref={end} />
    </div>
  );
}

/** Hewan's mark: an original monogram, her initial inside a woven-style diamond. Decorative. */
function HewanMark() {
  return (
    <svg aria-hidden focusable="false" width="36" height="36" viewBox="0 0 36 36" className="shrink-0 mt-0.5">
      <circle cx="18" cy="18" r="18" fill="#1C1917" />
      <path d="M18 5.5 L30.5 18 L18 30.5 L5.5 18 Z" fill="none" stroke="#C84B11" strokeWidth="1.5" />
      <path d="M12.5 12 v12 M23.5 12 v12 M12.5 18 h11" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
