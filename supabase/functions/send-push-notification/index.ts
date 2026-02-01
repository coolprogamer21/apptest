import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

// Input validation schema
const notificationTypes = ['event_created', 'event_updated', 'event_cancelled', 'event_reminder', 'event_deleted'] as const;
type NotificationType = typeof notificationTypes[number];

interface PushNotificationRequest {
  event_id: string;
  title: string;
  message: string;
  type: NotificationType;
}

// UUID validation regex
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validateInput(data: any): { valid: boolean; error?: string; data?: PushNotificationRequest } {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const { event_id, title, message, type } = data;

  if (!event_id || typeof event_id !== 'string' || !UUID_REGEX.test(event_id)) {
    return { valid: false, error: 'Invalid event_id: must be a valid UUID' };
  }

  if (!title || typeof title !== 'string' || title.length === 0 || title.length > 100) {
    return { valid: false, error: 'Invalid title: must be 1-100 characters' };
  }

  if (!message || typeof message !== 'string' || message.length === 0 || message.length > 500) {
    return { valid: false, error: 'Invalid message: must be 1-500 characters' };
  }

  if (!type || !notificationTypes.includes(type as NotificationType)) {
    return { valid: false, error: `Invalid type: must be one of ${notificationTypes.join(', ')}` };
  }

  return {
    valid: true,
    data: { event_id, title, message, type: type as NotificationType }
  };
}

// Send notification via OneSignal REST API using external user IDs
async function sendOneSignalNotification(
  appId: string,
  apiKey: string,
  externalUserIds: string[],
  title: string,
  message: string,
  data: Record<string, string>
): Promise<{ success: boolean; sent: number; error?: string }> {
  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${apiKey}`,
      },
      body: JSON.stringify({
        app_id: appId,
        include_external_user_ids: externalUserIds,
        headings: { en: title },
        contents: { en: message },
        data: data,
        ios_sound: 'default',
        android_sound: 'default',
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('OneSignal API error:', result);
      return { success: false, sent: 0, error: result.errors?.[0] || 'Failed to send notification' };
    }

    console.log('OneSignal notification sent successfully:', result);
    return { success: true, sent: result.recipients || externalUserIds.length };
  } catch (error: any) {
    console.error('Error sending OneSignal notification:', error);
    return { success: false, sent: 0, error: error.message };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Push notification request received');

    // Verify API key authentication
    const apiKey = req.headers.get('x-api-key');
    const expectedApiKey = Deno.env.get('PUSH_NOTIFICATION_API_KEY');

    if (!expectedApiKey) {
      console.error('PUSH_NOTIFICATION_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Compare trimmed values to handle whitespace/newline differences
    const trimmedApiKey = apiKey?.trim();
    const trimmedExpectedKey = expectedApiKey.trim();

    if (!trimmedApiKey || trimmedApiKey !== trimmedExpectedKey) {
      // Diagnostic logging (no secrets exposed)
      console.warn('Unauthorized push notification request', {
        headerPresent: !!apiKey,
        headerLength: apiKey?.length ?? 0,
        expectedLength: expectedApiKey.length,
        trimmedHeaderLength: trimmedApiKey?.length ?? 0,
        trimmedExpectedLength: trimmedExpectedKey.length,
        expectedHasWhitespace: expectedApiKey.length !== trimmedExpectedKey.length,
      });
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get OneSignal credentials
    const oneSignalAppId = Deno.env.get('ONESIGNAL_APP_ID');
    const oneSignalApiKey = Deno.env.get('ONESIGNAL_REST_API_KEY');

    if (!oneSignalAppId || !oneSignalApiKey) {
      console.error('OneSignal credentials not configured');
      return new Response(
        JSON.stringify({ error: 'OneSignal not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse and validate request
    const requestData = await req.json();
    const validation = validateInput(requestData);

    if (!validation.valid) {
      console.error('Invalid request data:', validation.error);
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { event_id, title, message, type } = validation.data!;
    console.log('Notification details:', { event_id, title, type });

    // Get all push subscriptions
    const { data: subscriptions, error: subsError } = await supabase
      .from('push_subscriptions')
      .select('user_id, subscription');

    if (subsError) {
      console.error('Error fetching subscriptions:', subsError);
      throw subsError;
    }

    if (!subscriptions || subscriptions.length === 0) {
      console.log('No push subscriptions found');
      return new Response(
        JSON.stringify({ success: true, message: 'No subscriptions to notify' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${subscriptions.length} subscriptions`);

    // Filter by notification preferences
    const { data: preferences, error: prefError } = await supabase
      .from('notification_preferences')
      .select('user_id, event_created, event_updated, event_cancelled, event_reminder')
      .in('user_id', subscriptions.map((s) => s.user_id));

    if (prefError) {
      console.error('Error fetching preferences:', prefError);
      throw prefError;
    }

    const filteredSubscriptions = subscriptions.filter((sub) => {
      const pref = preferences?.find((p) => p.user_id === sub.user_id);
      if (!pref) return true;

      switch (type) {
        case 'event_created': return pref.event_created;
        case 'event_updated': return pref.event_updated;
        case 'event_cancelled': return pref.event_cancelled;
        case 'event_reminder': return pref.event_reminder;
        case 'event_deleted': return pref.event_cancelled; // Use event_cancelled preference for deletions
        default: return true;
      }
    });

    console.log(`Sending to ${filteredSubscriptions.length} users after filtering`);

    // Collect external user IDs (Supabase user IDs)
    // These are linked to devices via Despia SDK's setonesignalplayerid
    // Deduplicate using Set to prevent multiple notifications to the same user
    const allUserIds = filteredSubscriptions
      .map((sub) => sub.user_id)
      .filter((id): id is string => !!id);
    
    // Filter to only enabled subscriptions (if subscription has enabled field)
    const enabledUserIds = filteredSubscriptions
      .filter((sub) => {
        const subData = sub.subscription as { enabled?: boolean } | null;
        return subData?.enabled !== false; // Include if enabled is true or undefined
      })
      .map((sub) => sub.user_id)
      .filter((id): id is string => !!id);

    // Use deduplicated set of enabled user IDs
    const externalUserIds = [...new Set(enabledUserIds)];

    console.log(`Found ${externalUserIds.length} unique external user IDs to notify (from ${allUserIds.length} total)`);

    // Send notification via OneSignal using external user IDs
    const notificationData = {
      event_id,
      type,
      url: `/event/${event_id}`,
    };

    const result = await sendOneSignalNotification(
      oneSignalAppId,
      oneSignalApiKey,
      externalUserIds,
      title,
      message,
      notificationData
    );

    console.log(`Push notifications result: ${result.sent} sent`);

    return new Response(
      JSON.stringify({
        success: result.success,
        sent: result.sent,
        total: externalUserIds.length,
        error: result.error,
      }),
      {
        status: result.success ? 200 : 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    console.error('Error in send-push-notification function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
