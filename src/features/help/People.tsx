import { useEffect, useState, type ReactNode } from 'react';
import { Check, MapPin } from 'lucide-react';
import { Btn } from '../../components/ui.tsx';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { getLocation, getQuickLocation, locationPermission } from '../../lib/location.ts';
import { alertSmsPrefix } from '../../lib/offline.ts';
import { SUBCITIES } from '../../lib/sampleData.ts';
import { maskPhone } from './Sos.tsx';

const input = 'h-[52px] w-full px-4 rounded-2xl border border-line2 bg-white text-[17px] text-ink';
const label = 'text-[15px] font-semibold';
const hint = 'text-[13px] text-muted leading-normal';
type LocCheck = 'idle' | 'busy' | 'ok' | 'fail' | 'blocked';
/** Letters only: no digits, so her unlock code can never end up in an SMS. */
const lettersOnly = (v: string) => v.replace(/[^\p{L}\p{M} .'-]/gu, '');
const tidy = (v: string) => v.replace(/\s+/g, ' ').trim();

function Section({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="p-5 rounded-[22px] glass flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h3 className="m-0 text-[19px] font-bold">{title}</h3>
        {sub && <p className="m-0 text-[14px] text-muted leading-normal">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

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
  const [saved, setSaved] = useState(false);
  const dirty = tidy(myName) !== (people.myName ?? '') || tidy(codeWord) !== (people.codeWord ?? '');
  // Nickname and code word save together: with the Save button, on leaving a field, or on Enter.
  const saveIdentity = () => {
    if (!dirty) return;
    void savePeople({ ...people, myName: tidy(myName) || undefined, codeWord: tidy(codeWord) || undefined });
    setSaved(true);
  };
  const preview = alertSmsPrefix({ from: s.smsFrom, code: s.smsCode }, myName, codeWord);

  useEffect(() => {
    let dead = false;
    void locationPermission().then((p) => { if (!dead && p === 'denied') setLoc('blocked'); });
    return () => { dead = true; };
  }, []);

  // She allows location here, on a calm day, so an alert never has to ask her in an emergency.
  const checkLoc = async () => {
    setLoc('busy');
    const p = (await getQuickLocation()) ?? (await getLocation());
    if (p) return setLoc('ok');
    setLoc((await locationPermission()) === 'denied' ? 'blocked' : 'fail');
  };

  const add = () => {
    if (!name.trim() || !validPhone) return;
    void savePeople({ ...people, contacts: [...people.contacts, { id: Date.now(), name: name.trim().slice(0, 40), phone: phone.trim() }] });
    setName(''); setPhone('');
  };

  return (
    <div className="col-narrow animate-up py-6 flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-[28px] font-bold">{s.myPeople}</h2>
        <p className="m-0 text-[16px] text-muted leading-normal">{s.myPeopleSub}</p>
      </div>

      <Section title={s.peopleList}>
        {people.contacts.length === 0
          ? <p className="m-0 px-4 py-3 rounded-2xl border border-dashed border-line2 text-[15px] text-muted">{s.noPeopleYet}</p>
          : <ul className="m-0 p-0 list-none flex flex-col gap-2">
              {people.contacts.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-white border border-line2">
                  <span aria-hidden className="w-10 h-10 shrink-0 rounded-full bg-accent-soft text-accent-ink font-bold flex items-center justify-center">{c.name.charAt(0).toUpperCase()}</span>
                  <span className="flex flex-col min-w-0 grow"><span className="text-[16px] font-semibold truncate">{c.name}</span><span className="text-[14px] text-muted whitespace-nowrap">{maskPhone(c.phone)}</span></span>
                  <button type="button" onClick={() => savePeople({ ...people, contacts: people.contacts.filter((x) => x.id !== c.id) })}
                    className="min-h-11 px-3.5 rounded-full border border-line2 bg-transparent text-[14px]">{s.remove}</button>
                </li>
              ))}
            </ul>}
        <form className="flex flex-col gap-3 pt-1" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5"><span className={label}>{s.name}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="off" /></label>
            <label className="flex flex-col gap-1.5"><span className={label}>{s.phoneNumber}</span>
              <input placeholder="09…" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ''))} className={input} autoComplete="off" /></label>
          </div>
          <Btn type="submit" variant="dark" disabled={!name.trim() || !validPhone}>{s.addPerson}</Btn>
        </form>
      </Section>

      <Section title={s.itsYou}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5"><span className={label}>{s.myName}</span>
            <input value={myName} maxLength={30} autoComplete="off" className={input}
              onChange={(e) => { setMyName(lettersOnly(e.target.value)); setSaved(false); }} onBlur={saveIdentity}
              onKeyDown={(e) => { if (e.key === 'Enter') saveIdentity(); }} />
            <span className={hint}>{s.myNameSub}</span></label>
          <label className="flex flex-col gap-1.5"><span className={label}>{s.codeWord}</span>
            <input value={codeWord} maxLength={30} autoComplete="off" className={input}
              onChange={(e) => { setCodeWord(lettersOnly(e.target.value)); setSaved(false); }} onBlur={saveIdentity}
              onKeyDown={(e) => { if (e.key === 'Enter') saveIdentity(); }} />
            <span className={hint}>{s.codeWordSub}</span></label>
        </div>
        {preview && (
          <div className="px-4 py-3 rounded-2xl bg-white border border-line2 text-[15px] leading-normal break-words">
            <span className="text-muted">{s.smsStarts} </span><span className="font-semibold">{preview}…</span>
          </div>
        )}
        <div className="flex items-center gap-3">
          <Btn variant="accent" className="min-w-[140px]" disabled={!dirty} onClick={saveIdentity}>{s.saveBtn}</Btn>
          <span aria-live="polite" className="text-[15px] font-semibold text-ink flex items-center gap-1.5">
            {saved && !dirty && <><Check size={18} className="text-accent" aria-hidden />{s.savedOk}</>}
          </span>
        </div>
      </Section>

      <Section title={s.locTitle} sub={s.locWhy}>
        <div className="flex items-center gap-3 flex-wrap">
          <button type="button" onClick={checkLoc} disabled={loc === 'busy'}
            className="min-h-12 px-4 rounded-full border border-line2 bg-white text-[15px] font-semibold flex items-center gap-2 disabled:opacity-60">
            <MapPin size={18} className="text-accent" aria-hidden />{s.locCheck}
          </button>
          <span className={loc === 'ok' ? 'text-[14px] font-semibold text-ink' : 'text-[14px] text-muted'} aria-live="polite">
            {loc === 'busy' ? s.smsLocWait : loc === 'ok' ? s.locWorks : loc === 'fail' ? s.locFail : loc === 'blocked' ? s.locBlocked : ''}
          </span>
        </div>
        <label className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white border border-line2 min-h-14">
          <span className="flex flex-col gap-0.5"><span className="text-[16px] font-semibold">{s.preciseLoc}</span><span className="text-[13px] text-muted">{s.autoLocSub}</span></span>
          <input type="checkbox" className="w-6 h-6 shrink-0 accent-[#C2410C]" checked={people.precise}
            onChange={(e) => { void savePeople({ ...people, precise: e.target.checked }); if (e.target.checked && loc !== 'ok') void checkLoc(); }} />
        </label>
        <label className="flex flex-col gap-1.5 pt-1"><span className={label}>{s.usualArea}</span>
          <select value={people.area} onChange={(e) => savePeople({ ...people, area: e.target.value })} className="h-[52px] px-3.5 rounded-2xl border border-line2 bg-white text-[16px]">
            {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          <span className={hint}>{s.usualAreaSub}</span></label>
      </Section>

      <p className="m-0 text-center text-[13px] text-muted">{s.savedHere}</p>
    </div>
  );
}
