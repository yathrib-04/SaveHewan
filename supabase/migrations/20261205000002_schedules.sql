-- Scheduled jobs (pg_cron + pg_net). Before running this migration, store two secrets in Vault
-- (Dashboard -> Project Settings -> Vault, or SQL):
--   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
--   select vault.create_secret('<service-role-key>', 'service_role_key');
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Every minute: fire safety timers that ran out (the alert goes out even if her phone died).
select cron.schedule('checkin-tick', '* * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/checkin-tick',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
    ),
    body := '{}'::jsonb
  );
$$);

-- Every 10 minutes: wipe expired shares, old events (30 days), used check-ins.
select cron.schedule('cleanup-expired', '*/10 * * * *', $$ select public.cleanup_expired(); $$);
