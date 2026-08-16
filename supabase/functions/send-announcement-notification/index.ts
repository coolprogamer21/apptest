import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type Action = 'created' | 'updated' | 'deleted';
const VALID_ACTIONS: Action[] = ['created', 'updated', 'deleted'];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401);

    const token = authHeader.replace('Bearer ', '');
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey);
    const { data: userData, error: userError } = await supabaseAuth.auth.getUser(token);
    if (userError || !userData?.user) return json({ error: 'Unauthorized' }, 401);

    const admin = createClient(supabaseUrl, supabaseServiceKey);

    const { data: roleData } = await admin
      .from('user_roles')
      .select('role')
      .eq('user_id', userData.user.id)
      .eq('role', 'pastor')
      .maybeSingle();

    if (!roleData) return json({ error: 'Forbidden' }, 403);

    const body = await req.json().catch(() => null);
    const action = body?.action as Action | undefined;
    if (!action || !VALID_ACTIONS.includes(action)) return json({ error: 'Invalid action' }, 400);

    const preview = typeof body?.preview === 'string' ? body.preview.slice(0, 140) : '';
    const postId = typeof body?.post_id === 'string' ? body.post_id : null;
    const clientKey = typeof body?.idempotency_key === 'string' ? body.idempotency_key.slice(0, 200) : null;

    // Deterministic key: same logical event => same key, so retries never duplicate.
    const idempotencyKey = clientKey ?? `announcement:${action}:${postId ?? 'unknown'}`;

    // Claim the key BEFORE sending. Unique violation => already delivered.
    const { error: claimError } = await admin
      .from('notification_dedupe')
      .insert({ idempotency_key: idempotencyKey });

    if (claimError) {
      if (claimError.code === '23505') {
        return json({ success: true, duplicate: true, sent: 0, idempotency_key: idempotencyKey });
      }
      throw claimError;
    }

    const releaseClaim = async () => {
      await admin.from('notification_dedupe').delete().eq('idempotency_key', idempotencyKey);
    };

    const oneSignalAppId = Deno.env.get('ONESIGNAL_APP_ID');
    const oneSignalApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY');
    if (!oneSignalAppId || !oneSignalApiKey) {
      await releaseClaim();
      return json({ error: 'OneSignal not configured' }, 500);
    }

    const { data: subscriptions, error: subsError } = await admin
      .from('push_subscriptions')
      .select('user_id, subscription');

    if (subsError) {
      await releaseClaim();
      throw subsError;
    }

    const externalUserIds = [
      ...new Set(
        (subscriptions ?? [])
          .filter((sub) => (sub.subscription as { enabled?: boolean } | null)?.enabled !== false)
          .map((sub) => sub.user_id)
          .filter((id): id is string => !!id)
      ),
    ];

    if (externalUserIds.length === 0) {
      return json({ success: true, sent: 0, message: 'No subscribers' });
    }

    const title =
      action === 'created'
        ? 'New Announcement'
        : action === 'updated'
          ? 'Announcement Updated'
          : 'Announcement Removed';

    const message =
      action === 'deleted'
        ? 'An announcement was removed'
        : preview || (action === 'created' ? 'A new announcement was posted' : 'An announcement was updated');

    // Deep link straight to the announcement details page when we know the post.
    const url = postId && action !== 'deleted' ? `/announcements/${postId}` : '/announcements';

    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${oneSignalApiKey}`,
      },
      body: JSON.stringify({
        app_id: oneSignalAppId,
        include_external_user_ids: externalUserIds,
        // OneSignal-side collapse guard: identical id within the window is not re-delivered.
        external_id: idempotencyKey,
        idempotency_key: idempotencyKey,
        collapse_id: idempotencyKey.slice(0, 64),
        headings: { en: title },
        contents: { en: message },
        data: { type: `announcement_${action}`, url, post_id: postId },
        url,
        ios_sound: 'default',
        android_sound: 'default',
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('OneSignal API error:', result);
      // Allow a genuine retry to succeed later.
      await releaseClaim();
      return json({ error: 'Failed to send notification' }, 500);
    }

    return json({
      success: true,
      sent: result.recipients ?? externalUserIds.length,
      idempotency_key: idempotencyKey,
      url,
    });
  } catch (error) {
    console.error('send-announcement-notification error:', error);
    return json({ error: 'Internal error' }, 500);
  }
});
