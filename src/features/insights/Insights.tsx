import { useEffect, useMemo, useState } from 'react';
import { DemoNote, LangSwitch, cx } from '../../components/ui.tsx';
import { makeInsightsApi, type Insights as Data } from '../../lib/backend/index.ts';
import { LOCAL_PARTNER } from '../../lib/backend/local.ts';
import { ALL, cellOf, type Cell } from '../../../supabase/functions/_shared/insights.ts';
import { NOT_GIVEN } from '../../../supabase/functions/_shared/taxonomy.ts';
import { useLang } from '../../lib/i18n/index.ts';
import { typeLabel } from '../safe/storyRows.ts';

const box = 'h-12 rounded-[12px] border border-line bg-white px-3.5 text-[16px]';

/**
 * /insights: anonymous counts for partner organisations. Not linked from her screens and not
 * pre-cached on her phone. Everything under 10 arrives from the server already hidden (null).
 */
export function Insights() {
  const { s, lang } = useLang();
  const api = useMemo(() => makeInsightsApi(), []);
  const [data, setData] = useState<Data | null>(null);
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);
  const [month, setMonth] = useState<string>(ALL);
  const [type, setType] = useState<string>(ALL);
  const [tip, setTip] = useState<string | null>(null);
  useEffect(() => { document.title = 'SaveHewan insights'; return () => { document.title = 'Weather'; }; }, []);

  const signIn = async () => {
    setBusy(true); setBad(false);
    try { await api.signIn(email, pw); setData(await api.load()); } catch { setBad(true); } finally { setBusy(false); }
  };
  const fmt = (c: Cell) => (c === null ? s.insFewer : String(c));
  const subName = (x: string) => (x === NOT_GIVEN ? s.insNotGiven : x);
  const monthName = (m: string) => (m === ALL ? s.insAllMonths : new Date(m + '-01T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'am' ? 'am-ET' : 'om-ET', { month: 'long', year: 'numeric', timeZone: 'UTC' }));

  if (!data) {
    return (
      <div className="min-h-full col py-8 flex flex-col gap-4 max-w-[480px]">
        <div className="flex items-center justify-between"><div className="text-[13px] tracking-[1.5px] text-ink-soft font-semibold">SAVEHEWAN · PARTNERS</div><LangSwitch /></div>
        <h1 className="m-0 text-[28px] font-bold leading-tight">{s.insTitle}</h1>
        <p className="m-0 text-[15px] text-ink-soft leading-normal">{s.insSub}</p>
        <form className="flex flex-col gap-2.5" onSubmit={(e) => { e.preventDefault(); void signIn(); }}>
          <div className="text-[18px] font-bold mt-2">{s.insLogin}</div>
          <input aria-label={s.insEmail} placeholder={s.insEmail} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={box} />
          <input aria-label={s.insPassword} placeholder={s.insPassword} type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className={box} />
          {bad && <div role="alert" className="text-[14px] text-accent-ink">{s.insBadLogin}</div>}
          <button type="submit" disabled={busy} className="min-h-12 rounded-[12px] bg-ink text-white font-bold border-0 disabled:opacity-60">{s.centreSignIn}</button>
        </form>
        {api.mode === 'local' && <DemoNote>Local demo mode (no Supabase): sign in with {LOCAL_PARTNER.email} / {LOCAL_PARTNER.password}. The data is SYNTHETIC. With Supabase, only accounts listed in insight_partners can open this page.</DemoNote>}
      </div>
    );
  }

  // Bars: one per sub-city for the chosen month and type, largest first; hidden values go last.
  const bars = data.subcities.map((x) => ({ x, v: cellOf(data, month, x, type) }))
    .sort((a, b) => (b.v ?? -1) - (a.v ?? -1));
  const max = Math.max(10, ...bars.map((b) => b.v ?? 0));

  return (
    <div className="min-h-full px-[max(18px,calc((100%-980px)/2))] py-8 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="text-[13px] tracking-[1.5px] text-ink-soft font-semibold">SAVEHEWAN · PARTNERS</div>
        <div className="flex items-center gap-2"><LangSwitch /><button type="button" onClick={() => { void api.signOut(); setData(null); setPw(''); }} className="h-10 px-3.5 rounded-full border border-line bg-white text-[14px] font-semibold">{s.insSignOut}</button></div>
      </div>
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[28px] font-bold leading-tight">{s.insTitle}</h1>
        <p className="m-0 text-[15px] text-ink-soft leading-normal">{s.insSub}</p>
      </div>
      {data.synthetic && <div role="note" className="self-start px-3 py-1.5 rounded-lg bg-accent-tint text-accent-ink text-[13px] font-bold tracking-[0.5px]">{s.insSynthetic}</div>}
      <p className="m-0 text-[13px] text-ink-soft leading-normal p-3 rounded-xl border border-dashed border-line">{s.insRule}</p>

      {/* Filters: one row above the chart. */}
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 text-[13px] text-ink-soft">{s.insMonth}
          <select value={month} onChange={(e) => setMonth(e.target.value)} className={box}>
            {[ALL, ...[...data.months].reverse()].map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-ink-soft">{s.insType}
          <select value={type} onChange={(e) => setType(e.target.value)} className={box}>
            <option value={ALL}>{s.insAllTypes}</option>
            {data.types.map((t) => <option key={t} value={t}>{typeLabel(s, t)}</option>)}
          </select>
        </label>
      </div>

      <section className="bg-white border border-line rounded-[18px] p-4 flex flex-col gap-3">
        <h2 className="m-0 text-[18px] font-bold">{s.insBySub} · {monthName(month)} · {type === ALL ? s.insAllTypes : typeLabel(s, type)}</h2>
        <ul className="m-0 p-0 list-none flex flex-col gap-[2px]" aria-label={s.insBySub}>
          {bars.map((b) => {
            const id = b.x;
            return (
              <li key={id} className="relative grid grid-cols-[9.5rem_1fr] sm:grid-cols-[11rem_1fr] items-center gap-3 min-h-9"
                tabIndex={0} onPointerEnter={() => setTip(id)} onPointerLeave={() => setTip(null)} onFocus={() => setTip(id)} onBlur={() => setTip(null)}>
                <span className="text-[14px] truncate">{subName(b.x)}</span>
                {/* Track leaves 7.5rem for the value label; bars never shrink, so length stays proportional. */}
                <span className="flex items-center gap-2 min-w-0" style={{ width: 'calc(100% - 7.5rem)' }}>
                  {b.v === null ? (
                    <span aria-hidden className="shrink-0 h-5 w-10 rounded-r-[4px] border border-dashed border-ink-soft bg-[repeating-linear-gradient(135deg,transparent_0_4px,rgba(94,90,85,.25)_4px_6px)]" />
                  ) : (
                    <span aria-hidden className="shrink-0 h-5 rounded-r-[4px] bg-accent" style={{ width: `${Math.max(1, (b.v / max) * 100)}%` }} />
                  )}
                  <span className={cx('shrink-0 text-[13px] whitespace-nowrap', b.v === null ? 'text-ink-soft italic' : 'font-semibold text-ink')}>{fmt(b.v)}</span>
                </span>
                {tip === id && (
                  <span role="tooltip" className="absolute z-10 left-[9.5rem] sm:left-[11rem] -top-9 px-2.5 py-1.5 rounded-lg bg-ink text-white text-[12px] whitespace-nowrap pointer-events-none">
                    <b>{fmt(b.v)}</b> · {subName(b.x)} · {monthName(month)}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-white border border-line rounded-[18px] p-4 flex flex-col gap-3">
        <h2 className="m-0 text-[18px] font-bold">{s.insTable} · {monthName(month)}</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-ink-soft">
                <th className="py-2 pr-3 font-semibold sticky left-0 bg-white">{s.insSubcity}</th>
                {data.types.map((t) => <th key={t} className="py-2 px-2 font-semibold text-right">{typeLabel(s, t)}</th>)}
                <th className="py-2 pl-2 font-semibold text-right">{s.insTotal}</th>
              </tr>
            </thead>
            <tbody>
              {[...data.subcities, ALL].map((x) => (
                <tr key={x} className={cx('border-t border-line', x === ALL && 'font-bold')}>
                  <th scope="row" className="py-2 pr-3 text-left font-semibold sticky left-0 bg-white whitespace-nowrap">{x === ALL ? s.insTotal : subName(x)}</th>
                  {[...data.types, ALL].map((t) => {
                    const c = cellOf(data, month, x, t);
                    return <td key={t} className={cx('py-2 px-2 text-right whitespace-nowrap', c === null && 'text-ink-soft italic font-normal')}>{fmt(c)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
