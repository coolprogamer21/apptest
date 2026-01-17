-- Create table to track sent event reminders (prevents duplicate reminders)
CREATE TABLE IF NOT EXISTS public.event_reminder_sent (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  sent_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.event_reminder_sent ENABLE ROW LEVEL SECURITY;

-- Users can view their own reminder history
CREATE POLICY "Users can view their own reminder history"
  ON public.event_reminder_sent
  FOR SELECT
  USING (auth.uid() = user_id);

-- Service role can insert reminders (edge function uses service role)
CREATE POLICY "Service role can insert reminders"
  ON public.event_reminder_sent
  FOR INSERT
  WITH CHECK (true);

-- Create index for efficient queries
CREATE INDEX idx_event_reminder_sent_event_id ON public.event_reminder_sent(event_id);
CREATE INDEX idx_event_reminder_sent_user_id ON public.event_reminder_sent(user_id);