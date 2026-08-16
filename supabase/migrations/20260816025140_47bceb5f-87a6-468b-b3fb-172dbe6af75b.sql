ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true;

DROP POLICY IF EXISTS "Anyone can view posts" ON public.posts;
CREATE POLICY "Anyone can view published posts"
ON public.posts FOR SELECT
USING (published = true OR has_role(auth.uid(), 'pastor'::app_role));

CREATE TABLE IF NOT EXISTS public.notification_dedupe (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT ALL ON public.notification_dedupe TO service_role;
ALTER TABLE public.notification_dedupe ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role only"
ON public.notification_dedupe FOR ALL
USING (false) WITH CHECK (false);