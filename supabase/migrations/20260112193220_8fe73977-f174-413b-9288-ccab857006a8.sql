-- Fix: Remove overly permissive notification INSERT policy
-- SECURITY DEFINER trigger functions (notify_event_change) bypass RLS automatically
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;

-- Add restrictive policy to prevent direct client inserts
-- This blocks client-side inserts while SECURITY DEFINER trigger still works
CREATE POLICY "Block direct notification inserts"
  ON public.notifications
  FOR INSERT
  WITH CHECK (false);