import { useEffect, useState } from 'react';
import { Option } from '../../components/ui.tsx';
import { useNav } from '../../app/nav.ts';
import { useSession } from '../../app/session.tsx';
import { useLang } from '../../lib/i18n/index.ts';
import { SERVICE_TYPES, SHELTER_WHERE, SUBCITIES, VERIFY_DETAIL, type Service, type ServiceType } from '../../lib/sampleData.ts';
import { cx } from '../../components/ui.tsx';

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
    <div className="col animate-up py-8 flex flex-col gap-4">
      <h2 className="m-0 text-[26px] font-bold">{s.needQ}</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {SERVICE_TYPES.map((n) => (
          <Option key={n} on={need === n} onClick={() => setNeed(n)} className={cx('min-h-16 text-center text-[16px] px-2', n === 'work' && 'col-span-2 md:col-span-1')}>{s[n]}</Option>
        ))}
      </div>
      {need === 'work' && <div className="text-[14px] text-muted leading-normal">{s.workSub}</div>}
      <label htmlFor="area" className="text-[17px] font-semibold mt-1">{s.areaQ}</label>
      <select id="area" value={area} onChange={(e) => setArea(e.target.value)} className="h-[54px] px-3.5 rounded-2xl border border-line2 bg-white text-[16px] md:max-w-md">
        {SUBCITIES.map((v) => <option key={v} value={v}>{v}</option>)}
      </select>
      {err && <div className="text-[15px] text-accent-ink">{s.netError}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {results.map((r) => (
        <div key={r.id} className="p-4 rounded-[18px] glass flex flex-col gap-1">
          <div className="text-[16px] font-semibold">{name(r)}</div>
          <div className="text-[14px] text-muted">{r.type === 'shelter' ? SHELTER_WHERE[L] : r.subcity}</div>
          <div className="text-[13px] text-muted">{VERIFY_DETAIL[L]}</div>
          {r.subcity === area && <div className="text-[13px] text-accent font-semibold">{s.nearYou}</div>}
        </div>
      ))}
      </div>
      {results.length > 0 && <div className="text-[12px] text-muted leading-normal">{s.sampleNote}</div>}
    </div>
  );
}
