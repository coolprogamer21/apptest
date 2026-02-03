-- Update the event-reminders cron job to use vault-based API key instead of hardcoded anon key
-- This allows key rotation without migration changes

-- First, remove the existing cron job
SELECT cron.unschedule('event-reminders-check');

-- Create a wrapper function that retrieves the API key from vault
CREATE OR REPLACE FUNCTION public.trigger_event_reminders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  api_key TEXT;
  request_id BIGINT;
BEGIN
  -- Get API key from vault secrets
  SELECT decrypted_secret INTO api_key
  FROM vault.decrypted_secrets
  WHERE name = 'PUSH_NOTIFICATION_API_KEY'
  LIMIT 1;

  IF api_key IS NULL THEN
    RAISE WARNING 'PUSH_NOTIFICATION_API_KEY not found in vault, skipping event reminders';
    RETURN;
  END IF;

  -- Call edge function with x-api-key header
  SELECT net.http_post(
    url := 'https://xtedqiihzttkrtcbqzpx.supabase.co/functions/v1/event-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-api-key', api_key
    ),
    body := '{}'::jsonb
  ) INTO request_id;
  
  RAISE NOTICE 'Event reminders triggered, request_id: %', request_id;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Failed to trigger event reminders: %', SQLERRM;
END;
$$;

-- Schedule the new function to run every 5 minutes
SELECT cron.schedule(
  'event-reminders-check',
  '*/5 * * * *',
  'SELECT public.trigger_event_reminders();'
);