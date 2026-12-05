import { useEffect, useState } from 'react';
import { Briefcase, HeartHandshake, Home as HouseIcon, MapPin, Scale, Stethoscope, type LucideIcon } from 'lucide-react';
import { Chip, IconBadge, Title, field } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { SERVICE_TYPES, SHELTER_WHERE, SUBCITIES, VERIFY_DETAIL, type Service, type ServiceType } from '../../lib/sampleData.ts';
import { cx } from '../../components/ui.tsx';

const NEED_ICON: Record<ServiceType, LucideIcon> = { medical: Stethoscope, legal: Scale, counsel: HeartHandshake, shelter: HouseIcon, work: Briefcase };

export function Finder() {
  const { s, L, lang } = useLang();
  const { api, people } = useSession();
  const { params } = useNav();
  const [need, setNeed] = useState<ServiceType>(params.need ?? 'medical');
  const [area, setArea] = useState(people.area);
  const [rows, setRows] = useState<Service[]>([]);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let dead = false;
    api.listServices(need).then((r) => { if (!dead) { setRows(r); setErr(false); } }).catch(() => { if (!dead) setErr(true); });
    return () => { dead = true; };
  }, [api, need]);

  const results = [...rows].sort((a, b) => Number(b.subcity === area) - Number(a.subcity === area));
  const name = (r: Service) => (lang === 'am' ? r.name_am : lang === 'om' ? r.name_om : r.name_en);

  return (
    <div className="col animate-up py-6 flex flex-col gap-3">
      <Title>{s.needQ}</Title>
      <div className="grid grid-cols-2 gap-3">
        {SERVICE_TYPES.map((n) => (
          <Chip key={n} icon={NEED_ICON[n]} on={need === n} onClick={() => setNeed(n)} className={cx('min-h-14 rounded-2xl text-[16px]', n === 'work' && 'col-span-2')}>{s[n]}</Chip>
        ))}
      </div>
      {need === 'work' && <div className="text-[14px] text-ink-soft leading-normal">{s.workSub}</div>}
      <label htmlFor="area" className="text-[17px] font-semibold mt-2">{s.areaQ}</label>
      <select id="area" value={area} onChange={(e) => setArea(e.target.value)} className={field}>
        {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
      </select>
      {err && <div className="text-[15px] text-accent-ink">{s.netError}</div>}
      {results.map((r) => (
        <div key={r.id} className={cx('p-4 rounded-2xl bg-surface border-[1.5px] flex gap-3.5', r.subcity === area ? 'border-accent' : 'border-line')}>
          <IconBadge icon={NEED_ICON[r.type]} />
          <div className="flex-1 min-w-0 flex flex-col gap-0.5">
            <div className="text-[18px] font-semibold leading-snug">{name(r)}</div>
            <div className="text-[15px] text-ink-soft flex items-center gap-1"><MapPin size={16} strokeWidth={1.75} aria-hidden className="shrink-0" />{r.type === 'shelter' ? SHELTER_WHERE[L] : r.subcity}</div>
            <div className="text-[14px] text-ink-soft">{VERIFY_DETAIL[L]}</div>
            {r.subcity === area && <div className="self-start mt-1 px-2.5 py-0.5 rounded-full bg-accent-tint text-accent-ink text-[13px] font-semibold">{s.nearYou}</div>}
          </div>
        </div>
      ))}
      {results.length > 0 && <div className="text-[13px] text-ink-soft leading-normal">{s.sampleNote}</div>}
    </div>
  );
}
