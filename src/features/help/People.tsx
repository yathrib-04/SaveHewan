import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { Btn } from '../../components/ui.tsx';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { getLocation, locationPermission } from '../../lib/location.ts';
import { SUBCITIES } from '../../lib/sampleData.ts';
import { maskPhone } from './Sos.tsx';

const input = 'h-[54px] px-4 rounded-2xl border border-line2 bg-white text-[17px] text-ink';
type LocCheck = 'idle' | 'busy' | 'ok' | 'fail' | 'blocked';

/** Trusted people: stored encrypted on the phone, sent to the server only when an alert goes out. */
export function PeopleScreen() {
  const { s } = useLang();
  const { people, savePeople } = useSession();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const validPhone = /^\+?\d[\d\s-]{6,16}\d$/.test(phone.trim());
  const [loc, setLoc] = useState<LocCheck>('idle');
  const [myName, setMyName] = useState(people.myName ?? '');
  const [codeWord, setCodeWord] = useState(people.codeWord ?? '');
  const saveCode = () => { const v = codeWord.replace(/\s+/g, ' ').trim(); if (v !== (people.codeWord ?? '')) void savePeople({ ...people, codeWord: v || undefined }); };
  const saveName = () => { const v = myName.replace(/\s+/g, ' ').trim(); if (v !== (people.myName ?? '')) void savePeople({ ...people, myName: v || undefined }); };

  useEffect(() => {
    let dead = false;
    void locationPermission().then((p) => { if (!dead && p === 'denied') setLoc('blocked'); });
    return () => { dead = true; };
  }, []);

  // She allows location here, on a calm day, so an alert never has to ask her in an emergency.
  const checkLoc = async () => {
    setLoc('busy');
    const p = await getLocation();
    if (p) return setLoc('ok');
    setLoc((await locationPermission()) === 'denied' ? 'blocked' : 'fail');
  };

  const add = () => {
    if (!name.trim() || !validPhone) return;
    void savePeople({ ...people, contacts: [...people.contacts, { id: Date.now(), name: name.trim().slice(0, 40), phone: phone.trim() }] });
    setName(''); setPhone('');
  };

  return (
    <div className="col-narrow animate-up py-6 flex flex-col gap-3.5">
      <h2 className="m-0 text-[28px] font-bold">{s.myPeople}</h2>
      <p className="m-0 text-[16px] text-muted leading-normal">{s.myPeopleSub}</p>
      {people.contacts.map((c) => (
        <div key={c.id} className="flex items-center justify-between px-4 py-3.5 rounded-[18px] glass">
          <div className="flex flex-col gap-0.5"><span className="text-[17px] font-semibold">{c.name}</span><span className="text-[14px] text-muted">{maskPhone(c.phone)}</span></div>
          <button type="button" onClick={() => savePeople({ ...people, contacts: people.contacts.filter((x) => x.id !== c.id) })} className="min-h-11 px-3.5 rounded-full border border-line2 bg-transparent text-[14px]">{s.remove}</button>
        </div>
      ))}
      <input aria-label={s.name} placeholder={s.name} value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="off" />
      <input aria-label={s.phone} placeholder="09…" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ''))} className={input} autoComplete="off" />
      <Btn variant="dark" disabled={!name.trim() || !validPhone} onClick={add}>{s.addPerson}</Btn>

      {/* Alerts the server sends (decoy, timer) come from another number: her name tells them who it is. */}
      <label htmlFor="my-name" className="text-[17px] font-semibold mt-3">{s.myName}</label>
      <input id="my-name" value={myName} maxLength={30} autoComplete="off" className={input}
        onChange={(e) => setMyName(e.target.value.replace(/[^\p{L}\p{M} .'-]/gu, ''))} onBlur={saveName}
        onKeyDown={(e) => { if (e.key === 'Enter') saveName(); }} />
      <div className="text-[14px] text-muted leading-normal -mt-1">{s.myNameSub}</div>

      <label htmlFor="code-word" className="text-[17px] font-semibold mt-3">{s.codeWord}</label>
      {/* Letters only: no digits, so her unlock code can never end up in an SMS. */}
      <input id="code-word" value={codeWord} maxLength={30} autoComplete="off" className={input}
        onChange={(e) => setCodeWord(e.target.value.replace(/[^\p{L}\p{M} .'-]/gu, ''))} onBlur={saveCode}
        onKeyDown={(e) => { if (e.key === 'Enter') saveCode(); }} />
      <div className="text-[14px] text-muted leading-normal -mt-1">{s.codeWordSub}</div>

      <label htmlFor="alert-area" className="text-[17px] font-semibold mt-3">{s.usualArea}</label>
      <select id="alert-area" value={people.area} onChange={(e) => savePeople({ ...people, area: e.target.value })} className="h-[54px] px-3.5 rounded-2xl border border-line2 bg-white text-[16px]">
        {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
      </select>
      <div className="text-[14px] text-muted">{s.usualAreaSub}</div>

      <h3 className="m-0 mt-3 text-[17px] font-semibold">{s.locTitle}</h3>
      <p className="m-0 text-[14px] text-muted leading-normal">{s.locWhy}</p>
      <div className="flex items-center gap-3 flex-wrap">
        <button type="button" onClick={checkLoc} disabled={loc === 'busy'}
          className="min-h-12 px-4 rounded-full border border-line2 bg-white text-[15px] font-semibold flex items-center gap-2 disabled:opacity-60">
          <MapPin size={18} className="text-accent" aria-hidden />{s.locCheck}
        </button>
        <span className={loc === 'ok' ? 'text-[14px] font-semibold text-ink' : 'text-[14px] text-muted'} aria-live="polite">
          {loc === 'busy' ? s.smsLocWait : loc === 'ok' ? s.locWorks : loc === 'fail' ? s.locFail : loc === 'blocked' ? s.locBlocked : ''}
        </span>
      </div>
      <label className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-[18px] glass min-h-14">
        <span className="flex flex-col gap-0.5"><span className="text-[16px] font-semibold">{s.preciseLoc}</span><span className="text-[13px] text-muted">{s.autoLocSub}</span></span>
        <input type="checkbox" className="w-6 h-6 shrink-0 accent-[#C2410C]" checked={people.precise}
          onChange={(e) => { void savePeople({ ...people, precise: e.target.checked }); if (e.target.checked && loc !== 'ok') void checkLoc(); }} />
      </label>
    </div>
  );
}
