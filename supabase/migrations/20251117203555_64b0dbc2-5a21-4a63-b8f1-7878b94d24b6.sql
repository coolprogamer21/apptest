-- Enable pg_net extension for HTTP requests from database
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Create function to send push notifications via edge function
CREATE OR REPLACE FUNCTION public.send_push_notification_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  notification_title TEXT;
  notification_message TEXT;
  notification_type TEXT;
  request_id BIGINT;
BEGIN
  -- Determine notification type and message based on operation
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

  -- Send HTTP request to edge function (non-blocking)
  SELECT net.http_post(
    url := 'https://xtedqiihzttkrtcbqzpx.supabase.co/functions/v1/send-push-notification',
    headers := jsonb_build_object(
      'Content-Type', 'application/json'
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
    -- Log error but don't fail the transaction
    RAISE WARNING 'Failed to send push notification: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Create trigger for push notifications (fires after the notification trigger)
DROP TRIGGER IF EXISTS send_push_notifications ON public.events;
CREATE TRIGGER send_push_notifications
AFTER INSERT OR UPDATE ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.send_push_notification_trigger();