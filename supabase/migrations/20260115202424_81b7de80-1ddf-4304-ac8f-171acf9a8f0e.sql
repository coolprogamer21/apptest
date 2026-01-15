-- Create RSVP table for event attendance tracking
CREATE TABLE public.event_rsvps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    user_id uuid NOT NULL,
    status text NOT NULL DEFAULT 'attending' CHECK (status IN ('attending', 'maybe', 'declined')),
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now(),
    UNIQUE (event_id, user_id)
);

-- Enable RLS
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;

-- Users can view all RSVPs for events (to see attendee counts)
CREATE POLICY "Users can view RSVPs" 
ON public.event_rsvps 
FOR SELECT 
TO authenticated
USING (true);

-- Users can manage their own RSVPs
CREATE POLICY "Users can manage their own RSVPs" 
ON public.event_rsvps 
FOR ALL 
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create trigger to update updated_at
CREATE TRIGGER update_event_rsvps_updated_at
BEFORE UPDATE ON public.event_rsvps
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();