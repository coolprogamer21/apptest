REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.get_event_rsvp_counts(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.trigger_event_reminders() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.create_notification_preferences() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_event_change() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.send_push_notification_trigger() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_rsvp_counts(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_event_rsvp_counts(uuid) TO service_role;