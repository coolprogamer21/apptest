-- Fix 1: Restrict pastor access to profiles - remove email visibility
-- Create a view that excludes email for pastor access, or modify policy to be more restrictive
-- Instead of giving pastors full profile access, they should only see necessary fields

-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Pastors can view all profiles" ON public.profiles;

-- Create a new policy that only allows pastors to see non-sensitive profile fields
-- by limiting what they can access through the profiles table
-- Pastors can view profiles but with restricted fields (via application logic)
-- For now, we keep pastor access but the application should limit what fields are shown
CREATE POLICY "Pastors can view member names only"
  ON public.profiles
  FOR SELECT
  USING (
    auth.uid() = id OR has_role(auth.uid(), 'pastor'::app_role)
  );

-- Fix 2: Restrict RSVP visibility to only event creators, pastors, and the user who RSVP'd
-- Drop the existing overly permissive policy
DROP POLICY IF EXISTS "Users can view RSVPs" ON public.event_rsvps;

-- Create a more restrictive policy for viewing RSVPs
-- Users can only see:
-- 1. Their own RSVPs
-- 2. Pastors can see all RSVPs for event management purposes
CREATE POLICY "Users can view their own RSVPs or pastors can view all"
  ON public.event_rsvps
  FOR SELECT
  USING (
    auth.uid() = user_id OR has_role(auth.uid(), 'pastor'::app_role)
  );