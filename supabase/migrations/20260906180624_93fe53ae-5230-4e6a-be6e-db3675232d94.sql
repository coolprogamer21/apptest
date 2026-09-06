-- 1. Restrict post-images reads to images attached to published posts (pastors exempt)
DROP POLICY "Post images readable by everyone" ON storage.objects;
CREATE POLICY "Post images readable for published posts"
ON storage.objects FOR SELECT TO public
USING (
  bucket_id = 'post-images'
  AND (
    EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.image_path = name AND p.published = true
    )
    OR public.has_role(auth.uid(), 'pastor')
  )
);

-- 2. Scope posts read policies so anonymous users never evaluate has_role
DROP POLICY "Anyone can view published posts" ON public.posts;
CREATE POLICY "Anonymous can view published posts"
ON public.posts FOR SELECT TO anon
USING (published = true);
CREATE POLICY "Authenticated can view posts"
ON public.posts FOR SELECT TO authenticated
USING (published = true OR public.has_role(auth.uid(), 'pastor'));

-- 3. Scope pastor policies to authenticated so has_role is never called by anon
DROP POLICY "Pastors can manage all events" ON public.events;
CREATE POLICY "Pastors can manage all events"
ON public.events FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'pastor'));

DROP POLICY "Users can view their own RSVPs or pastors can view all" ON public.event_rsvps;
CREATE POLICY "Users can view their own RSVPs or pastors can view all"
ON public.event_rsvps FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'pastor'));

DROP POLICY "Pastors can view member names only" ON public.profiles;
CREATE POLICY "Pastors can view member names only"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = id OR public.has_role(auth.uid(), 'pastor'));

DROP POLICY "Pastors can manage roles" ON public.user_roles;
CREATE POLICY "Pastors can manage roles"
ON public.user_roles FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'pastor'));

DROP POLICY "Pastors can view all roles" ON public.user_roles;
CREATE POLICY "Pastors can view all roles"
ON public.user_roles FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'pastor'));

-- 4. Revoke EXECUTE on SECURITY DEFINER functions from anon entirely
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_event_rsvp_counts(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.trigger_event_reminders() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.create_notification_preferences() FROM anon;
REVOKE EXECUTE ON FUNCTION public.notify_event_change() FROM anon;
REVOKE EXECUTE ON FUNCTION public.send_push_notification_trigger() FROM anon;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon;

-- 5. Revoke EXECUTE from authenticated on functions that must only run internally
REVOKE EXECUTE ON FUNCTION public.trigger_event_reminders() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.create_notification_preferences() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_event_change() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.send_push_notification_trigger() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM authenticated;

-- 6. Ensure the two functions the app legitimately calls remain available to signed-in users
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_rsvp_counts(uuid) TO authenticated;