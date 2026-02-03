import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

// Reminder time mappings in minutes
const reminderTimeMinutes: Record<string, number> = {
  '15 minutes': 15,
  '30 minutes': 30,
  '1 hour': 60,
  '2 hours': 120,
  '1 day': 1440,
};

// Validate API key for cron/internal use
function validateApiKey(req: Request): boolean {
  const apiKey = req.headers.get('x-api-key');
  const expectedKey = Deno.env.get('PUSH_NOTIFICATION_API_KEY');
  
  if (!expectedKey) {
    console.error('PUSH_NOTIFICATION_API_KEY secret is not configured');
    return false;
  }
  
  const trimmedApiKey = apiKey?.trim();
  const trimmedExpectedKey = expectedKey.trim();
  
  if (!trimmedApiKey || trimmedApiKey !== trimmedExpectedKey) {
    console.warn('API key validation failed');
    return false;
  }
  
  return true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Validate API key for security
  if (!validateApiKey(req)) {
    console.warn('Unauthorized event-reminders request');
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    console.log('Event reminders check started at:', new Date().toISOString());

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get API key for calling push notification function
    const pushApiKey = Deno.env.get('PUSH_NOTIFICATION_API_KEY');
    if (!pushApiKey) {
      console.error('PUSH_NOTIFICATION_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'Push API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get all users with event reminder preferences enabled
    const { data: preferences, error: prefError } = await supabase
      .from('notification_preferences')
      .select('user_id, reminder_time')
      .eq('event_reminder', true);

    if (prefError) {
      console.error('Error fetching notification preferences:', prefError);
      throw prefError;
    }

    if (!preferences || preferences.length === 0) {
      console.log('No users have event reminders enabled');
      return new Response(
        JSON.stringify({ success: true, message: 'No users with reminders enabled', sent: 0 }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${preferences.length} users with reminders enabled`);

    // Get upcoming active events
    const now = new Date();
    const maxReminderTime = Math.max(...Object.values(reminderTimeMinutes));
    const windowEnd = new Date(now.getTime() + maxReminderTime * 60 * 1000);

    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('id, title, date, time, location')
      .eq('status', 'active')
      .gte('date', now.toISOString().split('T')[0])
      .lte('date', windowEnd.toISOString().split('T')[0]);

    if (eventsError) {
      console.error('Error fetching events:', eventsError);
      throw eventsError;
    }

    if (!events || events.length === 0) {
      console.log('No upcoming events found');
      return new Response(
        JSON.stringify({ success: true, message: 'No upcoming events', sent: 0 }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Found ${events.length} potential events for reminders`);

    let totalRemindersSent = 0;

    // Process each event
    for (const event of events) {
      // Parse event datetime
      const eventDateTime = new Date(`${event.date}T${event.time}`);
      const minutesUntilEvent = (eventDateTime.getTime() - now.getTime()) / (1000 * 60);

      // Skip events that have already passed or are too far away
      if (minutesUntilEvent < 0 || minutesUntilEvent > maxReminderTime) {
        continue;
      }

      console.log(`Event "${event.title}" starts in ${Math.round(minutesUntilEvent)} minutes`);

      // Find users who should be reminded for this event
      const usersToRemind: string[] = [];

      for (const pref of preferences) {
        // Parse reminder time preference (e.g., "1 hour" -> 60 minutes)
        const reminderTimeStr = String(pref.reminder_time || '1 hour');
        const reminderMinutes = reminderTimeMinutes[reminderTimeStr] || 60;

        // Check if it's time to send reminder (within 5 minute window)
        const reminderWindowStart = reminderMinutes - 5;
        const reminderWindowEnd = reminderMinutes + 5;

        if (minutesUntilEvent >= reminderWindowStart && minutesUntilEvent <= reminderWindowEnd) {
          usersToRemind.push(pref.user_id);
        }
      }

      if (usersToRemind.length === 0) {
        continue;
      }

      console.log(`${usersToRemind.length} users should be reminded for event "${event.title}"`);

      // Check which reminders have already been sent
      const { data: sentReminders, error: sentError } = await supabase
        .from('event_reminder_sent')
        .select('user_id')
        .eq('event_id', event.id)
        .in('user_id', usersToRemind);

      if (sentError) {
        console.error('Error checking sent reminders:', sentError);
        continue;
      }

      const alreadySentUserIds = new Set(sentReminders?.map((r) => r.user_id) || []);
      const newUsersToRemind = usersToRemind.filter((id) => !alreadySentUserIds.has(id));

      if (newUsersToRemind.length === 0) {
        console.log(`All reminders already sent for event "${event.title}"`);
        continue;
      }

      console.log(`Sending reminders to ${newUsersToRemind.length} new users for event "${event.title}"`);

      // Call the push notification function
      const pushUrl = `${supabaseUrl}/functions/v1/send-push-notification`;
      // Trim API key before sending to avoid whitespace issues
      const pushResponse = await fetch(pushUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': pushApiKey.trim(),
        },
        body: JSON.stringify({
          event_id: event.id,
          title: `Reminder: ${event.title}`,
          message: `Starting soon at ${event.time} - ${event.location}`,
          type: 'event_reminder',
        }),
      });

      const pushResult = await pushResponse.json();
      console.log('Push notification result:', pushResult);

      if (pushResult.success) {
        // Record reminders as sent
        const reminderRecords = newUsersToRemind.map((user_id) => ({
          event_id: event.id,
          user_id,
        }));

        const { error: insertError } = await supabase
          .from('event_reminder_sent')
          .insert(reminderRecords);

        if (insertError) {
          console.error('Error recording sent reminders:', insertError);
        } else {
          totalRemindersSent += newUsersToRemind.length;
          console.log(`Recorded ${newUsersToRemind.length} reminders as sent`);
        }
      }
    }

    console.log(`Event reminders check complete. Total reminders sent: ${totalRemindersSent}`);

    return new Response(
      JSON.stringify({
        success: true,
        sent: totalRemindersSent,
        timestamp: new Date().toISOString(),
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error in event-reminders function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
