select cron.schedule(
  'generate-recurring-events-daily',
  '15 6 * * *',
  $$
  SELECT net.http_post(
    url:='https://xtedqiihzttkrtcbqzpx.supabase.co/functions/v1/generate-recurring-events',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'x-api-key', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'PUSH_NOTIFICATION_API_KEY' LIMIT 1)
    ),
    body:='{}'::jsonb
  ) as request_id;
  $$
);