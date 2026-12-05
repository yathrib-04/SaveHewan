import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cloud, CloudRain, Loader2, Search, Sun } from 'lucide-react';
import { eraseEverything, tryUnlock, type Unlocked } from '../../lib/db.ts';
import { CITIES, days, hours, type Sky } from './weatherData.ts';
import { DEMO } from '../../lib/demo.ts';
import { useOnline } from '../../lib/offline.ts';

const SkyIcon = ({ sky }: { sky: Sky }) => {
  const p = { size: 24, strokeWidth: 1.6, 'aria-hidden': true } as const;
  return sky === 'sun' ? <Sun {...p} /> : sky === 'rain' ? <CloudRain {...p} /> : <Cloud {...p} />;
};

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

  return (
    <main className="min-h-full bg-sky text-slate col py-[22px] flex flex-col gap-4">
      <form className="flex gap-2 items-center" onSubmit={(e) => { e.preventDefault(); void search(); }} role="search">
        <input
          aria-label="Search city" value={q} placeholder="Search city" autoComplete="off" autoCorrect="off" spellCheck={false}
          onChange={(e) => { setQ(e.target.value); setNotFound(false); }}
          className="flex-1 h-12 rounded-[14px] border border-[#CBD5E1] bg-white px-3.5 text-[16px] text-slate"
        />
        <button type="submit" aria-label="Search" className="w-12 h-12 rounded-[14px] bg-slate text-white flex items-center justify-center border-0">
          {busy ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Search size={20} aria-hidden />}
        </button>
      </form>
      {notFound && <div className="text-[14px] text-slate2">No city found. Try Addis Ababa, Hawassa, Adama, Bahir Dar or Dire Dawa.</div>}

      <div className="flex flex-col items-center gap-0.5 pt-3.5 pb-1.5">
        <h1 className="m-0 text-[20px] font-semibold">{city[0]}</h1>
        <div className="text-[88px] font-light leading-none tracking-[-3px]">{city[1]}°</div>
        <div className="text-[17px] text-[#3E4C59]">{city[2]}</div>
        <div className="text-[14px] text-slate2">H {city[3]}° · L {city[4]}°</div>
      </div>

      <div className="bg-white rounded-[20px] p-3.5 flex justify-between">
        {hours(city).map((h) => (
          <div key={h.t} className="flex flex-col items-center gap-1.5 text-[13px] text-[#3E4C59]">
            <span>{h.t}</span><SkyIcon sky={h.sky} /><span className="font-semibold text-slate">{h.d}°</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[20px] px-4 py-1.5">
        {days(city).map((d) => (
          <div key={d.n} className="flex items-center justify-between h-[46px] border-b last:border-b-0 border-[#EEF2F6] text-[15px]">
            <span className="w-[84px]">{d.n}</span><span className="flex-1 text-slate2">{d.c}</span>
            <span className="font-semibold">{d.hi}°</span><span className="w-10 text-right text-slate2">{d.lo}°</span>
          </div>
        ))}
      </div>

      <div className="text-[12px] text-slate2 text-center" aria-live="polite">{online ? 'Updated just now' : 'Offline · saved forecast'} · Sample forecast</div>
      <div className="flex justify-center gap-6 text-[13px]">
        <Link to="/learn" className="text-slate2 underline min-h-11 inline-flex items-center">Learn</Link>
        <button type="button" onClick={() => setSettings(true)} className="text-slate2 underline bg-transparent border-0 min-h-11">Settings</button>
      </div>
      {DEMO && (
        <div className="text-[11px] text-slate2 text-center leading-normal p-2 border border-dashed border-[#CBD5E1] rounded-xl">
          Demo only: type your secret code in the search to open SaveHewan · the decoy code opens the safe decoy
        </div>
      )}

      {settings && (
        <div className="fixed inset-0 z-20 bg-[rgba(31,41,51,.45)] flex items-end" role="dialog" aria-modal="true" onClick={() => { setSettings(false); setConfirmReset(false); }}>
          <div className="w-full max-w-[560px] mx-auto bg-white rounded-t-3xl p-5 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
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
    </main>
  );
}
