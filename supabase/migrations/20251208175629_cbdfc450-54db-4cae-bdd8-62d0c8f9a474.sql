-- Add recurrence fields to events table
ALTER TABLE public.events
ADD COLUMN is_recurring boolean NOT NULL DEFAULT false,
ADD COLUMN recurrence_pattern text CHECK (recurrence_pattern IN ('daily', 'weekly', 'biweekly', 'monthly', 'yearly')),
ADD COLUMN recurrence_end_date date,
ADD COLUMN parent_event_id uuid REFERENCES public.events(id) ON DELETE CASCADE;

-- Create index for faster lookups of recurring events
CREATE INDEX idx_events_recurring ON public.events(is_recurring) WHERE is_recurring = true;
CREATE INDEX idx_events_parent ON public.events(parent_event_id) WHERE parent_event_id IS NOT NULL;

-- Enable pg_cron and pg_net for scheduled jobs
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;