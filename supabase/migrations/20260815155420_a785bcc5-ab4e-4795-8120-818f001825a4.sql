CREATE TABLE public.posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  image_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.posts TO authenticated;
GRANT ALL ON public.posts TO service_role;

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view posts" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Pastors can create posts" ON public.posts FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'pastor') AND auth.uid() = author_id);
CREATE POLICY "Pastors can update posts" ON public.posts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'pastor'));
CREATE POLICY "Pastors can delete posts" ON public.posts FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'pastor'));

CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON public.posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_posts_created_at ON public.posts (created_at DESC);

ALTER PUBLICATION supabase_realtime ADD TABLE public.posts;

CREATE POLICY "Post images readable by everyone" ON storage.objects FOR SELECT USING (bucket_id = 'post-images');
CREATE POLICY "Pastors can upload post images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'post-images' AND public.has_role(auth.uid(), 'pastor'));
CREATE POLICY "Pastors can delete post images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'post-images' AND public.has_role(auth.uid(), 'pastor'));