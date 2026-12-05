-- The safety-timer job now proves itself with its own secret (header x-cron-secret) instead of the
-- service_role key, because new Supabase projects only have publishable/secret keys.
-- Before running this migration, store it in Vault (same value as the CRON_SECRET function secret):
--   select vault.create_secret('<32+ random characters>', 'cron_secret');
select cron.unschedule('checkin-tick');
select cron.schedule('checkin-tick', '* * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/checkin-tick',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{}'::jsonb
  );
$$);
