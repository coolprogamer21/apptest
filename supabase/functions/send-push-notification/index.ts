import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

// Input validation schema
const notificationTypes = ['event_created', 'event_updated', 'event_cancelled', 'event_reminder'] as const;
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
  // Check required fields
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const { event_id, title, message, type } = data;

  // Validate event_id (UUID)
  if (!event_id || typeof event_id !== 'string' || !UUID_REGEX.test(event_id)) {
    return { valid: false, error: 'Invalid event_id: must be a valid UUID' };
  }

  // Validate title (max 100 characters)
  if (!title || typeof title !== 'string' || title.length === 0 || title.length > 100) {
    return { valid: false, error: 'Invalid title: must be 1-100 characters' };
  }

  // Validate message (max 500 characters)
  if (!message || typeof message !== 'string' || message.length === 0 || message.length > 500) {
    return { valid: false, error: 'Invalid message: must be 1-500 characters' };
  }

  // Validate type (enum)
  if (!type || !notificationTypes.includes(type as NotificationType)) {
    return { valid: false, error: `Invalid type: must be one of ${notificationTypes.join(', ')}` };
  }

  return {
    valid: true,
    data: { event_id, title, message, type: type as NotificationType }
  };
}

interface PushSubscription {
  user_id: string;
  subscription: {
    endpoint: string;
    keys: {
      p256dh: string;
      auth: string;
    };
  };
}

// Function to send web push notification
async function sendWebPush(
  subscription: PushSubscription['subscription'],
  payload: string
): Promise<boolean> {
  const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
  const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  const vapidSubject = Deno.env.get('VAPID_SUBJECT');

  if (!vapidPublicKey || !vapidPrivateKey || !vapidSubject) {
    console.error('VAPID keys not configured');
    return false;
  }

  try {
    // Parse the endpoint to get the domain
    const endpointURL = new URL(subscription.endpoint);
    const audience = `${endpointURL.protocol}//${endpointURL.host}`;

    // Create JWT for VAPID
    const header = {
      typ: 'JWT',
      alg: 'ES256',
    };

    const jwtPayload = {
      aud: audience,
      exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60, // 12 hours
      sub: vapidSubject,
    };

    // Import VAPID private key
    const privateKeyBuffer = Uint8Array.from(
      atob(vapidPrivateKey.replace(/-/g, '+').replace(/_/g, '/')),
      (c) => c.charCodeAt(0)
    );

    const cryptoKey = await crypto.subtle.importKey(
      'pkcs8',
      privateKeyBuffer,
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      false,
      ['sign']
    );

    // Create JWT signature
    const encodedHeader = btoa(JSON.stringify(header))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
    const encodedPayload = btoa(JSON.stringify(jwtPayload))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    const unsignedToken = `${encodedHeader}.${encodedPayload}`;
    const signature = await crypto.subtle.sign(
      {
        name: 'ECDSA',
        hash: 'SHA-256',
      },
      cryptoKey,
      new TextEncoder().encode(unsignedToken)
    );

    const base64Signature = btoa(String.fromCharCode(...new Uint8Array(signature)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    const jwt = `${unsignedToken}.${base64Signature}`;

    // Encrypt the payload
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const payloadBuffer = new TextEncoder().encode(payload);

    // Send the notification
    const response = await fetch(subscription.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Encoding': 'aes128gcm',
        TTL: '86400',
        Authorization: `vapid t=${jwt}, k=${vapidPublicKey}`,
      },
      body: payloadBuffer,
    });

    console.log(`Push notification sent: ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error('Error sending push notification:', error);
    return false;
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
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

    if (!apiKey || apiKey !== expectedApiKey) {
      console.warn('Unauthorized push notification request - invalid API key');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse and validate request body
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

    // Get all users with push subscriptions and appropriate notification preferences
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

    // Filter users based on their notification preferences
    const { data: preferences, error: prefError } = await supabase
      .from('notification_preferences')
      .select('user_id, event_created, event_updated, event_cancelled, event_reminder')
      .in(
        'user_id',
        subscriptions.map((s) => s.user_id)
      );

    if (prefError) {
      console.error('Error fetching preferences:', prefError);
      throw prefError;
    }

    // Filter subscriptions based on preferences
    const filteredSubscriptions = subscriptions.filter((sub) => {
      const pref = preferences?.find((p) => p.user_id === sub.user_id);
      if (!pref) return true; // Send if no preferences set (default to all)

      switch (type) {
        case 'event_created':
          return pref.event_created;
        case 'event_updated':
          return pref.event_updated;
        case 'event_cancelled':
          return pref.event_cancelled;
        case 'event_reminder':
          return pref.event_reminder;
        default:
          return true;
      }
    });

    console.log(`Sending to ${filteredSubscriptions.length} users after filtering by preferences`);

    // Prepare notification payload
    const notificationPayload = JSON.stringify({
      title,
      body: message,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      data: {
        event_id,
        type,
        url: `/event/${event_id}`,
      },
    });

    // Send push notifications to all filtered subscriptions
    const results = await Promise.allSettled(
      filteredSubscriptions.map((sub) =>
        sendWebPush(sub.subscription as PushSubscription['subscription'], notificationPayload)
      )
    );

    const successCount = results.filter((r) => r.status === 'fulfilled' && r.value).length;
    const failureCount = results.length - successCount;

    console.log(`Push notifications sent: ${successCount} successful, ${failureCount} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        sent: successCount,
        failed: failureCount,
        total: filteredSubscriptions.length,
      }),
      {
        status: 200,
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
