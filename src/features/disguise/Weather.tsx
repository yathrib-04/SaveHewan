import { useEffect, useState } from 'react';
import { Cloud, CloudRain, Droplets, Loader2, Search, Settings as SettingsIcon, Sun, Thermometer, Wind } from 'lucide-react';
import { eraseEverything, tryUnlock, type Unlocked } from '../../lib/db.ts';
import { CITIES, days, details, hours, type Sky } from './weatherData.ts';
import { DEMO } from '../../lib/demo.ts';
import { useOnline } from '../../lib/offline.ts';

const SkyIcon = ({ sky, size = 18 }: { sky: Sky; size?: number }) => {
  const p = { size, strokeWidth: 1.8, 'aria-hidden': true } as const;
  return sky === 'sun' ? <Sun {...p} className="text-amber-500" /> : sky === 'rain' ? <CloudRain {...p} className="text-sky-500" /> : <Cloud {...p} className="text-slate-500" />;
};

const card = 'bg-white rounded-2xl border border-slate-200 shadow-sm';
const CHIPS = ['addis ababa', 'hawassa', 'adama', 'bahir dar', 'dire dawa', 'jimma'];

/**
 * A working weather page. Typing her secret code into the search opens SaveHewan;
 * the decoy code opens the decoy profile. Anything else is a normal city search.
 * There is never a "wrong PIN" message.
 */
export function Weather({ onUnlock, onReset }: { onUnlock: (u: Unlocked) => void; onReset: () => void }) {
  const [q, setQ] = useState('');
  const [city, setCity] = useState(CITIES['addis ababa']);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [settings, setSettings] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const online = useOnline();
  useEffect(() => { window.scrollTo(0, 0); document.title = 'Weather'; }, []);

  const search = async () => {
    const v = q.trim();
    if (!v || busy) return;
    if (/^\d{4,8}$/.test(v)) {
      setBusy(true);
      const u = await tryUnlock(v).catch(() => null);
      setBusy(false);
      if (u) { setQ(''); onUnlock(u); return; }
      setNotFound(true);
      return;
    }
    const c = CITIES[v.toLowerCase()];
    if (c) { setCity(c); setNotFound(false); setQ(''); } else setNotFound(true);
  };

  const d = details(city);
  return (
    <div className="min-h-full bg-[#F8FAFC] text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="col py-3 flex flex-wrap md:flex-nowrap items-center gap-3 md:gap-6">
          <div className="flex items-center gap-2.5 mr-auto md:mr-0 md:flex-1">
            <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center"><Sun size={20} strokeWidth={1.8} aria-hidden /></span>
            <span className="text-[18px] font-bold tracking-[-0.2px]">Weather</span>
          </div>
          <form className="order-last md:order-none w-full md:w-auto md:flex-[0_1_374px] flex gap-2 items-center" onSubmit={(e) => { e.preventDefault(); void search(); }} role="search">
            <input
              aria-label="Search city" value={q} placeholder="Search city (e.g. Addis Ababa)" autoComplete="off" autoCorrect="off" spellCheck={false}
              onChange={(e) => { setQ(e.target.value); setNotFound(false); }}
              className="flex-1 min-w-0 h-10 rounded-xl border border-slate-300 bg-white px-3 text-[14px] text-slate-900 placeholder:text-slate-400"
            />
            <button type="submit" aria-label="Search" className="shrink-0 w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center border-0">
              {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Search size={18} aria-hidden />}
            </button>
          </form>
          <div className="md:flex-1 flex justify-end">
            <button type="button" onClick={() => setSettings(true)} aria-label="Settings" title="Settings" className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-100 text-slate-800 flex items-center justify-center">
              <SettingsIcon size={18} aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <main className="col py-5 flex flex-col gap-4">
        {notFound && <div className="text-[14px] text-slate-500">No city found. Try Addis Ababa, Hawassa, Adama, Bahir Dar or Dire Dawa.</div>}
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
          {CHIPS.map((k) => {
            const on = CITIES[k][0] === city[0];
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => { setCity(CITIES[k]); setNotFound(false); }}
                className={on ? 'shrink-0 h-9 px-3.5 rounded-full bg-slate-900 text-white text-[13px] font-semibold border border-slate-900' : 'shrink-0 h-9 px-3.5 rounded-full bg-white text-slate-800 text-[13px] font-semibold border border-slate-200'}>
                {CITIES[k][0]}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-4 items-start">
          <div className="flex flex-col gap-4">
            <section className={`${card} p-4`}>
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold tracking-[0.8px] text-slate-500">LOCAL FORECAST</span>
                  <h1 className="m-0 text-[22px] font-bold leading-tight">{city[0]}</h1>
                  <span className="text-[14px] text-slate-600">{city[2]}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[48px] font-light leading-none tracking-[-2px]">{city[1]}°</span>
                  <span className="mt-1.5 text-[11px] text-slate-500">H {city[3]}° · L {city[4]}°</span>
                </div>
              </div>
              <div className="pt-3 grid grid-cols-3 gap-2.5">
                {([[Thermometer, 'Feels', `${d.feels}°`], [Droplets, 'Humidity', `${d.humidity}%`], [Wind, 'Wind', `${d.wind} km/h`]] as const).map(([Icon, label, value]) => (
                  <div key={label} className="rounded-xl bg-slate-50 px-3 py-2 flex items-center gap-2">
                    <Icon size={15} strokeWidth={1.8} className="shrink-0 text-sky-600" aria-hidden />
                    <span className="flex flex-col leading-tight"><span className="text-[11px] text-slate-500">{label}</span><span className="text-[12px] font-semibold">{value}</span></span>
                  </div>
                ))}
              </div>
            </section>

            <section className={`${card} p-4`}>
              <h2 className="m-0 mb-3 text-[13px] font-bold">Hourly Outlook</h2>
              <div className="grid grid-cols-5 gap-2">
                {hours(city).map((h) => (
                  <div key={h.t} className="rounded-xl bg-slate-50 py-2.5 flex flex-col items-center gap-1.5 text-[12px] text-slate-600">
                    <span>{h.t}</span><SkyIcon sky={h.sky} /><span className="font-semibold text-slate-900">{h.d}°</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className={`${card} px-4 pt-4 pb-2`}>
            <div className="flex items-baseline justify-between gap-3 mb-1">
              <h2 className="m-0 text-[13px] font-bold">5-Day Forecast</h2>
              <span className="text-[11px] text-slate-500 text-right" aria-live="polite">{online ? 'Updated just now' : 'Offline · saved forecast'} · Sample forecast</span>
            </div>
            {days(city).map((x) => (
              <div key={x.n} className="flex items-center h-[50px] border-b last:border-b-0 border-slate-100 text-[14px]">
                <span className="w-[84px] font-semibold">{x.n}</span><span className="flex-1 text-slate-600">{x.c}</span>
                <span className="font-semibold">{x.hi}°</span><span className="w-12 text-right text-slate-500">{x.lo}°</span>
              </div>
            ))}
          </section>
        </div>

        {DEMO && (
          <div className="text-[11px] text-slate-500 text-center leading-normal p-2 border border-dashed border-slate-300 rounded-xl">
            Demo only: type your secret code in the search to open SaveHewan · the decoy code opens the safe decoy
          </div>
        )}
      </main>

      {settings && (
        <div className="fixed inset-0 z-20 bg-[rgba(31,41,51,.45)] flex items-center justify-center p-4" role="dialog" aria-modal="true" onClick={() => { setSettings(false); setConfirmReset(false); }}>
          <div className="w-full max-w-[560px] bg-white rounded-3xl p-5 flex flex-col gap-3 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="text-[20px] font-semibold">Settings</div>
            <div className="text-[14px] text-slate2">Units: °C · Forecast: sample data</div>
            {!confirmReset ? (
              <button type="button" onClick={() => setConfirmReset(true)} className="min-h-[52px] rounded-2xl border border-[#CBD5E1] bg-white text-slate text-[16px] font-semibold">Reset app</button>
            ) : (
              <>
                <div className="text-[15px] leading-normal">This erases everything this app stored on this phone and starts fresh. <b>It cannot be recovered.</b></div>
                <button type="button" onClick={async () => { await eraseEverything(); setSettings(false); onReset(); }} className="min-h-[56px] rounded-2xl border-0 bg-slate text-white text-[16px] font-bold">Erase everything</button>
              </>
            )}
            <button type="button" onClick={() => { setSettings(false); setConfirmReset(false); }} className="min-h-12 bg-transparent border-0 text-slate2">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
