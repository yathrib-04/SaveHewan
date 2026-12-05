import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { Btn, Card, IconBadge, Muted, Title, field } from '../../components/ui.tsx';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { SUBCITIES } from '../../lib/sampleData.ts';
import { maskPhone } from './Sos.tsx';

const input = field;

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
    <div className="col animate-up py-6 flex flex-col gap-3">
      <Title>{s.myPeople}</Title>
      <Muted>{s.myPeopleSub}</Muted>
      {people.contacts.map((c) => (
        <Card key={c.id} className="flex items-center gap-3.5 py-3">
          <IconBadge icon={UserRound} />
          <div className="flex-1 min-w-0 flex flex-col"><span className="text-[18px] font-semibold">{c.name}</span><span className="text-[15px] text-ink-soft">{maskPhone(c.phone)}</span></div>
          <button type="button" onClick={() => savePeople({ ...people, contacts: people.contacts.filter((x) => x.id !== c.id) })} className="min-h-12 px-4 rounded-full border-[1.5px] border-line bg-transparent text-[15px] font-semibold hover:border-accent">{s.remove}</button>
        </Card>
      ))}
      <input aria-label={s.name} placeholder={s.name} value={name} onChange={(e) => setName(e.target.value)} className={input} autoComplete="off" />
      <input aria-label={s.phone} placeholder="09…" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ''))} className={input} autoComplete="off" />
      <Btn variant="dark" disabled={!name.trim() || !validPhone} onClick={add}>{s.addPerson}</Btn>

      <label htmlFor="alert-area" className="text-[17px] font-semibold mt-3">{s.areaQ}</label>
      <select id="alert-area" value={people.area} onChange={(e) => savePeople({ ...people, area: e.target.value })} className={field}>
        {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
      </select>
      <div className="text-[15px] text-ink-soft">{s.areaOnly}</div>
      <label className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-surface border-[1.5px] border-line min-h-16 cursor-pointer">
        <span className="flex flex-col gap-0.5"><span className="text-[17px] font-semibold">{s.preciseLoc}</span><span className="text-[14px] text-ink-soft">{s.preciseLocSub}</span></span>
        <input type="checkbox" className="w-6 h-6 accent-[#C84B11]" checked={people.precise} onChange={(e) => savePeople({ ...people, precise: e.target.checked })} />
      </label>
    </div>
  );
}
