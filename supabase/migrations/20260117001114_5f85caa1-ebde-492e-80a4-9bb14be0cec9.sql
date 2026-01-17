-- Enable required extensions for cron jobs
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Grant usage on cron schema
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

-- Schedule the event-reminders function to run every 5 minutes
SELECT cron.schedule(
  'event-reminders-check',
  '*/5 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://xtedqiihzttkrtcbqzpx.supabase.co/functions/v1/event-reminders',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh0ZWRxaWloenR0a3J0Y2JxenB4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0MDIwODYsImV4cCI6MjA3ODk3ODA4Nn0.byvyXrupPdPZx7XRCT38gjUdDYkOGoIPsezjuStPFhw"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);