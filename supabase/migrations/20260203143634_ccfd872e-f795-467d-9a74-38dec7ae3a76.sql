-- Fix events_public_read: Require authentication to view events
-- This prevents unauthenticated data harvesting while maintaining open access for congregation members

-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Everyone can view active events" ON public.events;

-- Create new policy requiring authentication
CREATE POLICY "Authenticated users can view active events"
  ON public.events
  FOR SELECT
  USING (status = 'active' AND auth.uid() IS NOT NULL);

-- Move pg_trgm extension to extensions schema (SUPA_extension_in_public fix)
-- Create extensions schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS extensions;
GRANT USAGE ON SCHEMA extensions TO postgres, anon, authenticated, service_role;

-- Note: We cannot move an existing extension to a new schema without dropping it first
-- This is a safe operation as pg_trgm is only used for text search optimization
DROP EXTENSION IF EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA extensions;