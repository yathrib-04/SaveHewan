import { useState } from 'react';
import { Smartphone, Zap } from 'lucide-react';
import { Card, ScreenHead, cx, ico } from '../../components/ui.tsx';
import { SETUP, type PhoneTab } from '../../lib/content.ts';
import { useLang } from '../../lib/i18n/index.ts';

const BASIC: [string, string, string] = ['Basic phone', 'ተራ ስልክ', 'Bilbila salphaa'];

/** Instant SOS without opening the app: verified steps per phone type (copied from the prototype). */
export function InstantSos() {
  const { s, L } = useLang();
  const [tab, setTab] = useState<PhoneTab>('android');
  const c = SETUP[tab][L];
  const tabs: [PhoneTab, string][] = [['android', 'Android'], ['iphone', 'iPhone'], ['basic', BASIC[L]]];
  return (
    <div className="col animate-up py-6 flex flex-col gap-3">
      <ScreenHead title={s.setupTitle} sub={s.setupWhy} listenId={`setup-${tab}`} listen={[s.setupTitle, s.setupWhy, s.triggerIs + ': ' + c.trigger, ...c.steps.map((st) => st.t), c.note].join(' ')} />
      <div className="grid grid-cols-3 bg-surface border-[1.5px] border-line rounded-full p-1 gap-1" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={cx('min-h-12 rounded-full border-0 text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors duration-200', tab === k ? 'bg-ink text-white' : 'bg-transparent text-ink')}>
            <Smartphone size={18} strokeWidth={1.75} aria-hidden fill={tab === k ? 'currentColor' : 'none'} fillOpacity={0.18} />{label}
          </button>
        ))}
      </div>
      <div className="px-4 py-4 rounded-2xl bg-accent text-white flex items-start gap-3.5">
        <span className="shrink-0 w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"><Zap {...ico()} /></span>
        <span className="flex flex-col gap-0.5"><span className="text-[14px]">{s.triggerIs}</span><span className="text-[20px] font-bold leading-snug">{c.trigger}</span></span>
      </div>
      {c.steps.map((st) => (
        <Card key={st.n} className="flex gap-3.5 py-3.5">
          <span className="shrink-0 w-8 h-8 rounded-full bg-ink text-white text-[15px] font-bold flex items-center justify-center">{st.n}</span>
          <span className="text-[16px] leading-normal">{st.t}</span>
        </Card>
      ))}
      <div className="text-[14px] text-ink-soft leading-normal">{c.note}</div>
    </div>
  );
}
