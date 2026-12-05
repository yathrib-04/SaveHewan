import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ListenButton, cx } from '../../components/ui.tsx';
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
    <div className="col-narrow flex-1 flex flex-col pt-3.5 pb-2 gap-2.5">
      <div className="flex items-start gap-2 justify-center">
        <div className="max-w-[320px] text-center text-[12px] text-muted leading-snug px-2.5 py-1.5 bg-[#EAE6E0] rounded-xl">{s.hewanNoteAi}</div>
        <ListenButton id="hewan" text={s.hewanNoteAi} />
      </div>
      <div aria-live="polite" className="flex flex-col gap-2.5">
        {msgs.map((m) => m.me ? (
          <div key={m.id} className="self-end max-w-[80%] flex flex-col items-end gap-[3px]">
            <div className="px-3.5 py-[11px] rounded-[18px_18px_4px_18px] bg-ink text-white text-[16px] leading-snug break-words">{m.text}</div>
            {m.scrubbed && <span className="text-[11px] text-muted">{s.numberHidden}</span>}
          </div>
        ) : (
          <div key={m.id} className="animate-up self-start max-w-[88%] flex flex-col gap-2">
            <div className="flex items-end gap-1.5">
              <div className={cx('px-3.5 py-3 rounded-[18px_18px_18px_4px] border text-[16px] leading-normal whitespace-pre-line',
                m.tone === 'danger' ? 'bg-white border-accent border-2' : m.tone === 'support' ? 'bg-accent-soft border-accent-soft' : 'bg-white border-line')}>{m.text}</div>
              <ListenButton small text={m.text} id={m.clip} />
            </div>
            {(m.id === last || m.tone) && m.acts.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {m.acts.map((a) => {
                  const pri = a === 'alert' || a === 'yes';
                  return (
                    <button key={a} type="button" onClick={() => act(a)} className={cx('min-h-11 px-3.5 rounded-full border text-[14px] font-semibold', pri ? 'bg-accent text-white border-accent' : 'bg-white text-ink border-line2')}>
                      {s[CHIP_LABEL[a]]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        {busy && <div className="self-start text-muted text-[20px] px-3" aria-label="…">•••</div>}
      </div>
      <div className="flex-1" />
      <form className="sticky bottom-0 flex gap-2 pt-2 pb-1 rounded-t-2xl backdrop-blur-md" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <input aria-label={s.typeHere} placeholder={s.typeHere} value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" maxLength={600}
          className="flex-1 h-[52px] rounded-[26px] border border-line2 bg-white px-[18px] text-[16px]" />
        <button type="submit" aria-label="Send" className="w-[52px] h-[52px] rounded-full bg-accent text-white border-0 flex items-center justify-center"><ArrowRight size={22} aria-hidden /></button>
      </form>
      <div ref={end} />
    </div>
  );
}
