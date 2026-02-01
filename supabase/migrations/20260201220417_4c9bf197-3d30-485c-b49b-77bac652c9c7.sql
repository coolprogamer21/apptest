-- Create a function to get RSVP counts for an event without exposing individual RSVPs
-- This allows regular users to see aggregate attendance without seeing who is attending
CREATE OR REPLACE FUNCTION public.get_event_rsvp_counts(event_uuid uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'attending', COALESCE(SUM(CASE WHEN status = 'attending' THEN 1 ELSE 0 END), 0),
    'maybe', COALESCE(SUM(CASE WHEN status = 'maybe' THEN 1 ELSE 0 END), 0),
    'declined', COALESCE(SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END), 0)
  )
  FROM public.event_rsvps
  WHERE event_id = event_uuid;
$$;