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

interface FCMTokenRecord {
  user_id: string;
  subscription: {
    fcm_token?: string;
    endpoint?: string;
    keys?: {
      p256dh: string;
      auth: string;
    };
  };
}

// Get OAuth2 access token from service account
async function getAccessToken(serviceAccount: any): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  
  const header = {
    alg: 'RS256',
    typ: 'JWT',
    kid: serviceAccount.private_key_id
  };

  const payload = {
    iss: serviceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600
  };

  // Encode header and payload
  const encodedHeader = btoa(JSON.stringify(header)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  
  const unsignedToken = `${encodedHeader}.${encodedPayload}`;

  // Import the private key
  const privateKeyPem = serviceAccount.private_key;
  const pemHeader = '-----BEGIN PRIVATE KEY-----';
  const pemFooter = '-----END PRIVATE KEY-----';
  const pemContents = privateKeyPem
    .replace(pemHeader, '')
    .replace(pemFooter, '')
    .replace(/\s/g, '');
  
  const binaryKey = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    binaryKey,
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  );

  // Sign the token
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(unsignedToken)
  );

  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  const jwt = `${unsignedToken}.${encodedSignature}`;

  // Exchange JWT for access token
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });

  if (!tokenResponse.ok) {
    const errorText = await tokenResponse.text();
    console.error('Failed to get access token:', errorText);
    throw new Error('Failed to get FCM access token');
  }

  const tokenData = await tokenResponse.json();
  return tokenData.access_token;
}

// Send FCM notification using HTTP v1 API
async function sendFCMNotification(
  fcmToken: string,
  title: string,
  body: string,
  data: Record<string, string>,
  accessToken: string,
  projectId: string
): Promise<boolean> {
  try {
    const response = await fetch(
      `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            token: fcmToken,
            notification: {
              title,
              body,
            },
            data,
            android: {
              priority: 'high',
              notification: {
                icon: 'ic_notification',
                color: '#1e3a8a',
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('FCM send failed:', errorText);
      return false;
    }

    console.log('FCM notification sent successfully');
    return true;
  } catch (error) {
    console.error('Error sending FCM notification:', error);
    return false;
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

    if (!apiKey || apiKey !== expectedApiKey) {
      console.warn('Unauthorized push notification request');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get FCM service account
    const serviceAccountJson = Deno.env.get('FCM_SERVICE_ACCOUNT');
    if (!serviceAccountJson) {
      console.error('FCM_SERVICE_ACCOUNT not configured');
      return new Response(
        JSON.stringify({ error: 'FCM not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const serviceAccount = JSON.parse(serviceAccountJson);
    const projectId = serviceAccount.project_id;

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
        default: return true;
      }
    });

    console.log(`Sending to ${filteredSubscriptions.length} users after filtering`);

    // Get access token for FCM
    const accessToken = await getAccessToken(serviceAccount);

    // Send notifications
    const notificationData = {
      event_id,
      type,
      url: `/event/${event_id}`,
    };

    const results = await Promise.allSettled(
      filteredSubscriptions.map(async (sub) => {
        const subscription = sub.subscription as FCMTokenRecord['subscription'];
        
        // Check if this is an FCM token subscription
        if (subscription.fcm_token) {
          return sendFCMNotification(
            subscription.fcm_token,
            title,
            message,
            notificationData,
            accessToken,
            projectId
          );
        }
        
        // Skip web push subscriptions (no longer supported)
        console.log('Skipping web push subscription for user:', sub.user_id);
        return false;
      })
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
