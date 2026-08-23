import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
};

const CHURCH_TZ = 'America/New_York';

// Offset (ms) of the church timezone at a given UTC instant
function tzOffsetMs(ts: number): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: CHURCH_TZ,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const parts = Object.fromEntries(
    dtf.formatToParts(new Date(ts)).map((p) => [p.type, p.value])
  ) as Record<string, string>;
  const hour = parts.hour === '24' ? '0' : parts.hour;
  const asUTC = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(hour), Number(parts.minute), Number(parts.second)
  );
  return asUTC - ts;
}

// Interpret a stored (date, time) pair as church-local wall time -> UTC instant
function churchTimeToUtc(dateStr: string, timeStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh = 0, mi = 0, ss = 0] = (timeStr || '00:00:00').split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mi, ss);
  // two passes so DST transitions resolve correctly
  let utc = guess - tzOffsetMs(guess);
  utc = guess - tzOffsetMs(utc);
  return new Date(utc);
}

// reminder_time is a Postgres interval: "01:00:00", "1 day", "00:15:00", ...
function parseReminderMinutes(value: unknown): number {
  if (value == null) return 60;
  if (typeof value === 'number') return value;
  if (typeof value === 'object') {
    const v = value as Record<string, number>;
    return (v.days || 0) * 1440 + (v.hours || 0) * 60 + (v.minutes || 0) + Math.round((v.seconds || 0) / 60);
  }
  const str = String(value).trim().toLowerCase();
  let minutes = 0;
  const dayMatch = str.match(/(\d+)\s*day/);
  if (dayMatch) minutes += Number(dayMatch[1]) * 1440;
  const hourWord = str.match(/(\d+)\s*hour/);
  if (hourWord) minutes += Number(hourWord[1]) * 60;
  const minWord = str.match(/(\d+)\s*min/);
  if (minWord) minutes += Number(minWord[1]);
  const clock = str.match(/(\d+):(\d{2})(?::(\d{2}))?/);
  if (clock) minutes += Number(clock[1]) * 60 + Number(clock[2]);
  return minutes > 0 ? minutes : 60;
}

function formatChurchTime(timeStr: string): string {
  const [hh = 0, mi = 0] = (timeStr || '00:00').split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 || 12;
  return `${hour12}:${String(mi).padStart(2, '0')} ${period}`;
}

const MAX_REMINDER_MINUTES = 1440; // longest supported lead time (1 day)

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
    const maxReminderTime = MAX_REMINDER_MINUTES;
    // pad the date range by a day on each side so timezone offsets can't
    // exclude an event that is in range in church-local time
    const rangeStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const windowEnd = new Date(now.getTime() + (maxReminderTime + 1440) * 60 * 1000);

    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('id, title, date, time, location')
      .eq('status', 'active')
      .gte('date', rangeStart.toISOString().split('T')[0])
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
      const eventDateTime = churchTimeToUtc(event.date, event.time);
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
        const reminderMinutes = parseReminderMinutes(pref.reminder_time);

        // Fire once the lead time is reached, cron runs every 5 minutes.
        // event_reminder_sent guarantees a single delivery per user/event.
        const reminderWindowStart = reminderMinutes - 6;
        const reminderWindowEnd = reminderMinutes;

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
          message: `Starting at ${formatChurchTime(event.time)} - ${event.location}`,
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
