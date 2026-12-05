-- Prompt 2: Work and money support, 8 forms of abuse in USSD, anonymous insights.

-- Rebuild: a 5th need in Find a safe place.
alter type public.service_type add value if not exists 'work';

-- USSD category menu now has the 8 forms of abuse.
alter table public.ussd_reports drop constraint if exists ussd_reports_category_check;
alter table public.ussd_reports add constraint ussd_reports_category_check check (category between 1 and 8);

-- ---------- anonymous insights ----------
-- Monthly counters only: month x sub-city x abuse type. No device, no text, no date finer than a month.
create table public.insight_counts (
  month date not null check (extract(day from month) = 1),
  subcity text not null check (subcity in ('Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gulele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk-Lafto', 'Yeka', 'Not given')),
  abuse_type text not null check (abuse_type in ('physical', 'sexual', 'emotional', 'economic', 'harmful', 'online', 'trafficking', 'other')),
  n integer not null default 0 check (n >= 0),
  synthetic boolean not null default false,
  primary key (month, subcity, abuse_type, synthetic)
);
alter table public.insight_counts enable row level security; -- no client policies: read only by the insights function

-- Partner organisations allowed to open /insights (demo: add users by hand, see seed.sql).
create table public.insight_partners (
  user_id uuid primary key references auth.users on delete cascade,
  org text not null
);
alter table public.insight_partners enable row level security; -- no client policies

-- Events may carry a sub-city and type only in flight: this trigger adds them to the monthly
-- counter, then blanks both fields, so no stored event row links a place, a type and a time.
alter table public.events add column if not exists subcity text, add column if not exists abuse_type text;

create or replace function public.events_to_insights() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.abuse_type in ('physical', 'sexual', 'emotional', 'economic', 'harmful', 'online', 'trafficking', 'other') then
    insert into public.insight_counts (month, subcity, abuse_type, n)
    values (
      date_trunc('month', new.at)::date,
      case when new.subcity in ('Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gulele', 'Kirkos', 'Kolfe Keranio', 'Lemi Kura', 'Lideta', 'Nifas Silk-Lafto', 'Yeka') then new.subcity else 'Not given' end,
      new.abuse_type, 1)
    on conflict (month, subcity, abuse_type, synthetic) do update set n = public.insight_counts.n + 1;
  end if;
  new.subcity := null;
  new.abuse_type := null;
  return new;
end $$;
revoke all on function public.events_to_insights from public, anon, authenticated;

create trigger events_to_insights before insert on public.events
  for each row execute function public.events_to_insights();

-- Counters are kept for 24 months (they hold no personal data); events stay 30 days as before.
create or replace function public.cleanup_insights() returns void
language sql security definer set search_path = public as $$
  delete from public.insight_counts where month < (date_trunc('month', now()) - interval '24 months')::date;
$$;
revoke all on function public.cleanup_insights from public, anon, authenticated;
select cron.schedule('cleanup-insights', '0 3 1 * *', $$ select public.cleanup_insights(); $$);
