CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
      and (_user_id = auth.uid() or auth.uid() is null)
  )
$$;

CREATE OR REPLACE FUNCTION public.get_event_rsvp_counts(event_uuid uuid)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT jsonb_build_object(
    'attending', COALESCE(SUM(CASE WHEN r.status = 'attending' THEN 1 ELSE 0 END), 0),
    'maybe', COALESCE(SUM(CASE WHEN r.status = 'maybe' THEN 1 ELSE 0 END), 0),
    'declined', COALESCE(SUM(CASE WHEN r.status = 'declined' THEN 1 ELSE 0 END), 0)
  )
  FROM public.event_rsvps r
  WHERE r.event_id = event_uuid
    AND auth.uid() IS NOT NULL
    AND (
      public.has_role(auth.uid(), 'pastor')
      OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_uuid AND e.status = 'active')
    );
$$;

DROP POLICY IF EXISTS "Service role can insert reminders" ON public.event_reminder_sent;

DROP POLICY IF EXISTS "Avatars are publicly accessible" ON storage.objects;