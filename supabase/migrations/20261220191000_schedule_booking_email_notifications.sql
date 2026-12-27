create extension if not exists pg_net;

select cron.unschedule(jobid)
from cron.job
where jobname = 'send-mekano-booking-emails';

select cron.schedule(
  'send-mekano-booking-emails',
  '* * * * *',
  $job$
    select net.http_post(
      url := (select decrypted_secret from vault.decrypted_secrets where name = 'mekano_project_url')
        || '/functions/v1/send-booking-notifications',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'mekano_anon_key'),
        'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'mekano_anon_key')
      ),
      body := jsonb_build_object('source', 'cron'),
      timeout_milliseconds := 10000
    );
  $job$
);
