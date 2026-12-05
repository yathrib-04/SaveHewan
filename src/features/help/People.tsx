import { useState } from 'react';
import { Btn } from '../../components/ui.tsx';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { SUBCITIES } from '../../lib/sampleData.ts';
import { maskPhone } from './Sos.tsx';

const input = 'h-[54px] px-4 rounded-2xl border border-line2 bg-white text-[17px] text-ink';

/** Trusted people: stored encrypted on the phone, sent to the server only when an alert goes out. */
export function PeopleScreen() {
  const { s } = useLang();
  const { people, savePeople } = useSession();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const validPhone = /^\+?\d[\d\s-]{6,16}\d$/.test(phone.trim());

  const add = () => {
    if (!name.trim() || !validPhone) return;
    void savePeople({ ...people, contacts: [...people.contacts, { id: Date.now(), name: name.trim().slice(0, 40), phone: phone.trim() }] });
    setName(''); setPhone('');
  };

  return (
    <div className="col animate-up py-6 flex flex-col gap-3.5">
      <h2 className="m-0 text-[28px] font-bold">{s.myPeople}</h2>
      <p className="m-0 text-[16px] text-muted leading-normal">{s.myPeopleSub}</p>
      {people.contacts.map((c) => (
        <div key={c.id} className="flex items-center justify-between px-4 py-3.5 rounded-[18px] bg-white border border-line">
          <div className="flex flex-col gap-0.5"><span className="text-[17px] font-semibold">{c.name}</span><span className="text-[14px] text-muted">{maskPhone(c.phone)}</span></div>
          <button type="button" onClick={() => savePeople({ ...people, contacts: people.contacts.filter((x) => x.id !== c.id) })} className="min-h-11 px-3.5 rounded-full border border-line2 bg-transparent text-[14px]">{s.remove}</button>
        </div>
      ))}
      <input aria-label={s.name} placeholder={s.name} value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="off" />
      <input aria-label={s.phone} placeholder="09…" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ''))} className={input} autoComplete="off" />
      <Btn variant="dark" disabled={!name.trim() || !validPhone} onClick={add}>{s.addPerson}</Btn>

      <label htmlFor="alert-area" className="text-[17px] font-semibold mt-3">{s.areaQ}</label>
      <select id="alert-area" value={people.area} onChange={(e) => savePeople({ ...people, area: e.target.value })} className="h-[54px] px-3.5 rounded-2xl border border-line2 bg-white text-[16px]">
        {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
      </select>
      <div className="text-[14px] text-muted">{s.areaOnly}</div>
      <label className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-[18px] bg-white border border-line min-h-14">
        <span className="flex flex-col gap-0.5"><span className="text-[16px] font-semibold">{s.preciseLoc}</span><span className="text-[13px] text-muted">{s.preciseLocSub}</span></span>
        <input type="checkbox" className="w-6 h-6 accent-[#C2410C]" checked={people.precise} onChange={(e) => savePeople({ ...people, precise: e.target.checked })} />
      </label>
    </div>
  );
}
