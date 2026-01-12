-- Fix: Update the push notification trigger to include API key from vault
-- The trigger currently calls the edge function without authentication, causing 401 errors

CREATE OR REPLACE FUNCTION public.send_push_notification_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  notification_title TEXT;
  notification_message TEXT;
  notification_type TEXT;
  request_id BIGINT;
  api_key TEXT;
BEGIN
  -- Get API key from vault secrets
  SELECT decrypted_secret INTO api_key
  FROM vault.decrypted_secrets
  WHERE name = 'PUSH_NOTIFICATION_API_KEY'
  LIMIT 1;

  -- If no API key found, log warning and skip (don't block the event operation)
  IF api_key IS NULL THEN
    RAISE WARNING 'PUSH_NOTIFICATION_API_KEY not found in vault, skipping push notification';
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    notification_type := 'event_created';
    notification_title := 'New Event: ' || NEW.title;
    notification_message := 'A new event has been added to the calendar';
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
      notification_type := 'event_cancelled';
      notification_title := 'Event Cancelled: ' || NEW.title;
      notification_message := 'This event has been cancelled';
    ELSE
      notification_type := 'event_updated';
      notification_title := 'Event Updated: ' || NEW.title;
      notification_message := 'Event details have been updated';
    END IF;
  ELSE
    RETURN NEW;
  END IF;

  -- Call edge function with proper authentication
  SELECT net.http_post(
    url := 'https://xtedqiihzttkrtcbqzpx.supabase.co/functions/v1/send-push-notification',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-api-key', api_key
    ),
    body := jsonb_build_object(
      'event_id', NEW.id,
      'title', notification_title,
      'message', notification_message,
      'type', notification_type
    )
  ) INTO request_id;

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Failed to send push notification: %', SQLERRM;
    RETURN NEW;
END;
$function$;