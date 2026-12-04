-- SaveHewan schema. RLS is ON for every table. Clients never get UPDATE/DELETE on shares:
-- every state change goes through a SECURITY DEFINER function that checks who is asking.
-- Her side is an anonymous Supabase user (auth.uid() = her per-device id).
-- A centre account is a normal (non-anonymous) user linked in centre_members.

create extension if not exists pgcrypto;

create type public.service_type as enum ('medical', 'legal', 'counsel', 'shelter');
create type public.share_status as enum ('waiting', 'requested', 'granted', 'denied', 'revoked');

-- ---------- services (public directory, synthetic) ----------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  type public.service_type not null,
  name_am text not null, name_om text not null, name_en text not null,
  subcity text not null,
  hours text not null default '[verify]',
  phone text not null default '[verify]',
  is_sample boolean not null default true
);
alter table public.services enable row level security;
create policy services_read on public.services for select to anon, authenticated using (true);

-- ---------- centres ----------
create table public.centres (
  id uuid primary key default gen_random_uuid(),
  name_am text not null, name_om text not null, name_en text not null,
  public_key_jwk jsonb,
  is_sample boolean not null default true
);
alter table public.centres enable row level security;

create table public.centre_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  centre_id uuid not null references public.centres (id) on delete cascade
);
alter table public.centre_members enable row level security;
create policy members_read_own on public.centre_members for select to authenticated using (user_id = auth.uid());

create or replace function public.is_centre_member(p_centre uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.centre_members m where m.centre_id = p_centre and m.user_id = auth.uid());
$$;

create policy centres_read on public.centres for select to anon, authenticated using (true);
create policy centres_update_own_key on public.centres for update to authenticated
  using (public.is_centre_member(id)) with check (public.is_centre_member(id));
revoke update on public.centres from anon, authenticated;
grant update (public_key_jwk) on public.centres to authenticated;

-- ---------- shares (ciphertext only) ----------
create table public.shares (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique check (code_hash ~ '^[0-9a-f]{64}$'),
  centre_id uuid not null references public.centres (id),
  ciphertext text check (ciphertext is null or length(ciphertext) <= 400000),
  iv text check (iv is null or length(iv) <= 32),
  wrapped_key text check (wrapped_key is null or length(wrapped_key) <= 1024),
  status public.share_status not null default 'waiting',
  device_id uuid not null default auth.uid(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index shares_centre_idx on public.shares (centre_id);
create index shares_device_idx on public.shares (device_id);
alter table public.shares enable row level security;

create policy shares_insert_own on public.shares for insert to authenticated
  with check (
    device_id = auth.uid()
    and status = 'waiting'
    and wrapped_key is null
    and ciphertext is not null
    and expires_at > now()
    and expires_at <= now() + interval '24 hours 5 minutes'
  );
create policy shares_read_party on public.shares for select to authenticated
  using (device_id = auth.uid() or public.is_centre_member(centre_id));
-- no update / delete policies: see functions below
revoke update, delete on public.shares from anon, authenticated;

-- ---------- access log (no personal data) ----------
create table public.access_log (
  id bigint generated always as identity primary key,
  share_id uuid not null references public.shares (id) on delete cascade,
  centre_id uuid not null,
  action text not null check (action in ('requested', 'granted', 'denied', 'opened', 'revoked', 'expired')),
  at timestamptz not null default now()
);
alter table public.access_log enable row level security;
create policy access_log_read_party on public.access_log for select to authenticated
  using (
    public.is_centre_member(centre_id)
    or exists (select 1 from public.shares s where s.id = share_id and s.device_id = auth.uid())
  );

-- ---------- share state machine ----------
create or replace function public.request_share(p_code_hash text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_centre uuid;
begin
  update public.shares set status = 'requested', updated_at = now()
   where code_hash = p_code_hash and status = 'waiting' and expires_at > now() and public.is_centre_member(centre_id)
   returning id, centre_id into v_id, v_centre;
  if v_id is not null then insert into public.access_log (share_id, centre_id, action) values (v_id, v_centre, 'requested'); end if;
  return v_id; -- null = "This code does not work" (wrong, used, expired, or another centre's)
end $$;

create or replace function public.grant_share(p_id uuid, p_wrapped text) returns void
language plpgsql security definer set search_path = public as $$
declare v_centre uuid;
begin
  if p_wrapped is null or length(p_wrapped) > 1024 then raise exception 'bad key'; end if;
  update public.shares set status = 'granted', wrapped_key = p_wrapped, updated_at = now()
   where id = p_id and device_id = auth.uid() and status = 'requested' and expires_at > now()
   returning centre_id into v_centre;
  if v_centre is null then raise exception 'not allowed'; end if;
  insert into public.access_log (share_id, centre_id, action) values (p_id, v_centre, 'granted');
end $$;

create or replace function public.deny_share(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_centre uuid;
begin
  update public.shares set status = 'denied', ciphertext = null, iv = null, wrapped_key = null, updated_at = now()
   where id = p_id and device_id = auth.uid() and status in ('waiting', 'requested')
   returning centre_id into v_centre;
  if v_centre is not null then insert into public.access_log (share_id, centre_id, action) values (p_id, v_centre, 'denied'); end if;
end $$;

create or replace function public.revoke_share(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_centre uuid;
begin
  update public.shares set status = 'revoked', ciphertext = null, iv = null, wrapped_key = null, updated_at = now()
   where id = p_id and device_id = auth.uid()
   returning centre_id into v_centre;
  if v_centre is not null then insert into public.access_log (share_id, centre_id, action) values (p_id, v_centre, 'revoked'); end if;
end $$;

create or replace function public.log_open(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_centre uuid;
begin
  select centre_id into v_centre from public.shares
   where id = p_id and status = 'granted' and public.is_centre_member(centre_id);
  if v_centre is null then raise exception 'not allowed'; end if;
  insert into public.access_log (share_id, centre_id, action) values (p_id, v_centre, 'opened');
end $$;

revoke all on function public.request_share, public.grant_share, public.deny_share, public.revoke_share, public.log_open from public, anon;
grant execute on function public.request_share, public.grant_share, public.deny_share, public.revoke_share, public.log_open to authenticated;

-- Realtime: both parties get row changes (RLS applies to realtime).
alter publication supabase_realtime add table public.shares;

-- ---------- check-ins (server-side safety timer) ----------
create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null,
  due_at timestamptz not null,
  subcity text not null,
  lang text not null check (lang in ('am', 'om', 'en')),
  status text not null default 'running' check (status in ('running', 'fired', 'cancelled')),
  contacts_encrypted_for_send text not null,
  created_at timestamptz not null default now()
);
create index checkins_due_idx on public.checkins (due_at) where status = 'running';
alter table public.checkins enable row level security; -- no client policies: Edge Functions only (service role)

-- ---------- vetted knowledge for Hewan ----------
create table public.knowledge (
  id bigint generated always as identity primary key,
  intent text not null,
  lang text not null check (lang in ('am', 'om', 'en')),
  answer text not null,
  reviewed_by text,
  reviewed_at timestamptz,
  unique (intent, lang)
);
alter table public.knowledge enable row level security;
create policy knowledge_read_reviewed on public.knowledge for select to anon, authenticated using (reviewed_at is not null);

-- ---------- events only (no names, numbers, text or locations) ----------
create table public.events (
  id bigint generated always as identity primary key,
  event text not null check (event ~ '^[a-z_]{1,40}$'),
  lang text check (lang is null or lang in ('am', 'om', 'en')),
  at timestamptz not null default now()
);
alter table public.events enable row level security; -- no client policies: written by Edge Functions only

-- ---------- USSD stories (categories only; never the phone number) ----------
create table public.ussd_reports (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  category smallint not null check (category between 1 and 5),
  when_code smallint not null check (when_code between 1 and 4),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours'
);
alter table public.ussd_reports enable row level security; -- Edge Functions only

-- ---------- clean-up (scheduled, see the next migration) ----------
create or replace function public.cleanup_expired() returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.access_log (share_id, centre_id, action)
    select id, centre_id, 'expired' from public.shares where expires_at < now() and status in ('waiting', 'requested', 'granted');
  update public.shares set status = 'revoked', ciphertext = null, iv = null, wrapped_key = null, updated_at = now()
   where expires_at < now() and status in ('waiting', 'requested', 'granted');
  update public.shares set ciphertext = null, iv = null, wrapped_key = null where status in ('denied', 'revoked') and ciphertext is not null;
  delete from public.shares where created_at < now() - interval '30 days';
  delete from public.events where at < now() - interval '30 days';
  delete from public.ussd_reports where expires_at < now();
  delete from public.checkins where status <> 'running' or due_at < now() - interval '1 day';
end $$;
revoke all on function public.cleanup_expired from public, anon, authenticated;
