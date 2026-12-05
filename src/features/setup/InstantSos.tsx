import { useState } from 'react';
import { ListenButton, cx } from '../../components/ui.tsx';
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
      <div className="flex items-start justify-between gap-3"><h2 className="m-0 text-[26px] font-bold leading-snug">{s.setupTitle}</h2><ListenButton id={`setup-${tab}`} text={[s.setupTitle, s.setupWhy, s.triggerIs + ': ' + c.trigger, ...c.steps.map((st) => st.t), c.note].join(' ')} /></div>
      <p className="m-0 text-[15px] text-muted leading-normal">{s.setupWhy}</p>
      <div className="grid grid-cols-3 bg-chip rounded-full p-1 gap-1" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cx('h-11 rounded-full border-0 text-[13px] font-semibold', tab === k ? 'bg-ink text-white' : 'bg-transparent text-ink')}>{label}</button>
        ))}
      </div>
      <div className="px-[18px] py-4 rounded-[20px] bg-accent text-white flex flex-col gap-1">
        <div className="text-[13px] opacity-90">{s.triggerIs}</div>
        <div className="text-[20px] font-bold leading-snug">{c.trigger}</div>
      </div>
      {c.steps.map((st) => (
        <div key={st.n} className="flex gap-3 px-4 py-3.5 rounded-2xl bg-white border border-line">
          <span className="shrink-0 w-7 h-7 rounded-full bg-ink text-white text-[13px] font-bold flex items-center justify-center">{st.n}</span>
          <span className="text-[15px] leading-normal">{st.t}</span>
        </div>
      ))}
      <div className="text-[13px] text-muted leading-normal">{c.note}</div>
    </div>
  );
}
