import { useContext, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, BatteryCharging, Briefcase, Camera, ChevronRight, DoorOpen, Ear, Flag, Gavel, Globe, Hand, HeartHandshake,
  Info, KeyRound, Landmark, Lock, MessageCircleWarning, Scale, ScanSearch, Share2, ShoppingBag, Smartphone, Users, type LucideIcon,
} from 'lucide-react';
import { Btn, ListenButton, cx } from '../../components/ui.tsx';
import { NavContext } from '../../app/nav.ts';
import type { TopicKey } from '../../lib/content.ts';
import { DECK_ORDER, DECKS, LEGAL_AID_CARD, type DeckIcon } from '../../lib/decks.ts';
import { fill, useLang, type Strings } from '../../lib/i18n/index.ts';
import { SAMPLE_SERVICES } from '../../lib/sampleData.ts';

const ICON: Record<DeckIcon, LucideIcon> = {
  hand: Hand, message: MessageCircleWarning, alert: AlertTriangle, phone: Smartphone, ear: Ear, heart: HeartHandshake,
  door: DoorOpen, share: Share2, bag: ShoppingBag, key: KeyRound, battery: BatteryCharging, camera: Camera, lock: Lock,
  search: ScanSearch, flag: Flag, landmark: Landmark, users: Users, gavel: Gavel, briefcase: Briefcase, globe: Globe, info: Info, scale: Scale,
};
export const TOPIC_LABEL: Record<TopicKey, keyof Strings> = { signs: 'tpSigns', friend: 'tpFriend', plan: 'tpPlan', online: 'tpOnline', rights: 'tpRights' };
const SWIPE_PX = 50;

/** The 5 Dig deeper topics as a list of buttons (Learn map and the certificate screen). */
export function TopicList({ onTopic, title }: { onTopic: (k: TopicKey) => void; title: string }) {
  const { s } = useLang();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="text-[18px] font-bold md:col-span-2">{title}</div>
      {DECK_ORDER.map((k) => (
        <button key={k} type="button" onClick={() => onTopic(k)} className="min-h-[58px] rounded-2xl glass text-[16px] font-semibold flex items-center justify-between gap-3 p-4 text-left hover:border-accent">
          {s[TOPIC_LABEL[k]]}<ChevronRight size={18} strokeWidth={2} aria-hidden />
        </button>
      ))}
    </div>
  );
}

/**
 * Step-by-step card deck: one idea per card, icon, progress dots, Back/Next, swipe on touch
 * screens, arrow keys, and a Listen button per card (clip id = card id).
 */
export function CardDeck({ topic, onDone }: { topic: TopicKey; onDone: () => void }) {
  const { s, L } = useLang();
  const nav = useContext(NavContext);
  const cards = DECKS[topic];
  const [i, setI] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const c = cards[i];
  const Icon = ICON[c.icon];
  const last = i === cards.length - 1;
  const prev = () => setI((n) => Math.max(0, n - 1));
  const next = () => (last ? onDone() : setI((n) => n + 1));

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setI((n) => Math.min(cards.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [cards.length]);

  const legal = c.id === LEGAL_AID_CARD ? SAMPLE_SERVICES.filter((x) => x.type === 'legal') : [];

  return (
    <div className="col-narrow animate-up flex-1 py-6 flex flex-col gap-4">
      <h2 className="m-0 text-[26px] font-bold">{s[TOPIC_LABEL[topic]]}</h2>
      <div
        key={c.id}
        className="animate-pop flex-1 min-h-[300px] rounded-[26px] glass p-6 flex flex-col gap-4 select-none touch-pan-y"
        onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const st = start.current; start.current = null;
          if (!st) return;
          const dx = e.clientX - st.x; const dy = e.clientY - st.y;
          if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
          if (dx < 0 && !last) setI(i + 1);
          if (dx > 0) prev();
        }}
        onPointerCancel={() => { start.current = null; }}
        aria-roledescription="card"
        aria-label={fill(s.cardOf, { n: i + 1, m: cards.length })}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="shrink-0 w-16 h-16 rounded-full bg-accent-soft text-accent-ink flex items-center justify-center"><Icon size={32} strokeWidth={1.7} aria-hidden /></span>
          <ListenButton id={c.id} text={`${c.title[L]}. ${c.body[L]}`} />
        </div>
        <h3 className="m-0 text-[24px] leading-snug font-bold">{c.title[L]}</h3>
        <p className="m-0 text-[18px] leading-normal text-[#3F3B37]">{c.body[L]}</p>
        {legal.length > 0 && (
          <ul className="m-0 p-0 list-none flex flex-col gap-1.5">
            {legal.map((x) => (
              <li key={x.id} className="text-[14px] px-3 py-2 rounded-xl bg-bg border border-line">
                <b className="font-semibold">{[x.name_en, x.name_am, x.name_om][L]}</b> · {x.subcity}
              </li>
            ))}
          </ul>
        )}
        {legal.length > 0 && nav && <Btn className="text-[15px] min-h-12" onClick={() => nav.go('finder', { need: 'legal' })}>{s.findLegalAid}</Btn>}
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <div className="flex gap-2" aria-hidden>
          {cards.map((x, n) => <span key={x.id} className={cx('h-2.5 rounded-full transition-[width]', n === i ? 'w-6 bg-accent' : 'w-2.5 bg-line2')} />)}
        </div>
        <span className="text-[13px] text-muted" aria-live="polite">{fill(s.cardOf, { n: i + 1, m: cards.length })}</span>
      </div>
      {topic === 'rights' && <div className="text-[12px] text-muted leading-normal p-3 border border-dashed border-line2 rounded-[14px]">{s.rightsFooter}</div>}
      <div className="flex gap-2.5">
        <Btn className="flex-1 font-semibold" disabled={i === 0} onClick={prev}>{s.back}</Btn>
        <Btn variant="dark" className="flex-[2]" onClick={next}>{last ? s.done : s.next}</Btn>
      </div>
    </div>
  );
}
