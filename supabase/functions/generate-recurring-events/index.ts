import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
};

// Validate API key for internal/cron use
function validateApiKey(req: Request): boolean {
  const apiKey = req.headers.get("x-api-key");
  const expectedKey = Deno.env.get("PUSH_NOTIFICATION_API_KEY");
  
  if (!expectedKey) {
    console.error("PUSH_NOTIFICATION_API_KEY secret is not configured");
    return false;
  }
  
  // Compare trimmed values to handle whitespace/newline differences
  const trimmedApiKey = apiKey?.trim();
  const trimmedExpectedKey = expectedKey.trim();
  
  if (!trimmedApiKey || trimmedApiKey !== trimmedExpectedKey) {
    // Diagnostic logging (no secrets exposed)
    console.warn("API key validation failed", {
      headerPresent: !!apiKey,
      headerLength: apiKey?.length ?? 0,
      expectedLength: expectedKey.length,
      trimmedHeaderLength: trimmedApiKey?.length ?? 0,
      trimmedExpectedLength: trimmedExpectedKey.length,
      expectedHasWhitespace: expectedKey.length !== trimmedExpectedKey.length,
    });
    return false;
  }
  
  return true;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Authenticate the request using API key
  console.log("Recurring events generation request received");
  
  if (!validateApiKey(req)) {
    console.warn("Unauthorized recurring events generation request");
    return new Response(
      JSON.stringify({ error: "Unauthorized" }),
      { 
        status: 401, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }

  try {
    console.log("Starting recurring events generation...");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all active recurring events that need instances generated
    const { data: recurringEvents, error: fetchError } = await supabase
      .from("events")
      .select("*")
      .eq("is_recurring", true)
      .eq("status", "active")
      .is("parent_event_id", null);

    if (fetchError) {
      console.error("Error fetching recurring events:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${recurringEvents?.length || 0} recurring events`);

    // Rate limiting: prevent processing too many events at once
    const MAX_RECURRING_EVENTS = 50;
    if (recurringEvents && recurringEvents.length > MAX_RECURRING_EVENTS) {
      console.warn(`Too many recurring events to process (${recurringEvents.length}), limiting to ${MAX_RECURRING_EVENTS}`);
      return new Response(
        JSON.stringify({ 
          error: "Too many recurring events to process at once", 
          count: recurringEvents.length,
          limit: MAX_RECURRING_EVENTS 
        }),
        { 
          status: 429, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    const generatedEvents: any[] = [];
    const skippedEvents: string[] = [];
    // work in UTC date-only terms so no partial-day drift occurs
    const todayStr = new Date().toISOString().split("T")[0];
    const today = new Date(`${todayStr}T00:00:00Z`);
    const lookAheadDays = 60; // Generate events for the next 60 days

    for (const event of recurringEvents || []) {
      // Validate parent event is still active before creating instances
      if (event.status !== 'active') {
        console.log(`Skipping inactive parent event: ${event.title} (status: ${event.status})`);
        skippedEvents.push(event.title);
        continue;
      }
      const eventDate = new Date(`${event.date}T00:00:00Z`);
      const endDate = event.recurrence_end_date
        ? new Date(`${event.recurrence_end_date}T00:00:00Z`)
        : null;
      
      // Calculate next occurrence dates
      const nextDates = calculateNextOccurrences(
        eventDate,
        event.recurrence_pattern,
        today,
        lookAheadDays,
        endDate
      );

      for (const nextDate of nextDates) {
        // Check if this instance already exists
        const dateStr = nextDate.toISOString().split("T")[0];

        // never duplicate the parent occurrence itself
        if (dateStr === event.date) continue;

        const { data: existing } = await supabase
          .from("events")
          .select("id")
          .eq("parent_event_id", event.id)
          .eq("date", dateStr)
          .maybeSingle();

        if (!existing) {
          // Create the instance
          const { data: newEvent, error: insertError } = await supabase
            .from("events")
            .insert({
              title: event.title,
              description: event.description,
              date: dateStr,
              time: event.time,
              location: event.location,
              category: event.category,
              status: "active",
              created_by: event.created_by,
              parent_event_id: event.id,
              is_recurring: false,
              attendee_count: event.attendee_count ?? null,
            })
            .select()
            .single();

          if (insertError) {
            console.error(`Error creating event instance for ${event.title}:`, insertError);
          } else {
            console.log(`Created event instance: ${event.title} on ${dateStr}`);
            generatedEvents.push(newEvent);
          }
        }
      }
    }

    console.log(`Generated ${generatedEvents.length} new event instances`);

    // Log invocation summary for audit trail
    console.log(`Recurring events generation completed: ${generatedEvents.length} created, ${skippedEvents.length} skipped`);

    return new Response(
      JSON.stringify({
        success: true,
        generated: generatedEvents.length,
        skipped: skippedEvents.length,
        events: generatedEvents,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in generate-recurring-events:", errorMessage);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

function calculateNextOccurrences(
  startDate: Date,
  pattern: string,
  today: Date,
  lookAheadDays: number,
  endDate: Date | null
): Date[] {
  const dates: Date[] = [];
  const maxDate = new Date(today);
  maxDate.setUTCDate(maxDate.getUTCDate() + lookAheadDays);

  let currentDate = new Date(startDate);

  // Move currentDate forward until it's on/after today (date granularity).
  // Guarded so a bad/unknown pattern can never loop forever.
  let guard = 0;
  while (currentDate < today && guard++ < 5000) {
    currentDate = getNextDate(currentDate, pattern);
  }

  // Generate dates within the look-ahead window
  let iterations = 0;
  while (currentDate <= maxDate && iterations++ < 400) {
    if (endDate && currentDate > endDate) break;

    dates.push(new Date(currentDate));
    currentDate = getNextDate(currentDate, pattern);
  }

  return dates;
}

function getNextDate(current: Date, pattern: string): Date {
  const next = new Date(current);

  switch ((pattern || "weekly").toLowerCase()) {
    case "daily":
      next.setUTCDate(next.getUTCDate() + 1);
      break;
    case "weekly":
      next.setUTCDate(next.getUTCDate() + 7);
      break;
    case "biweekly":
      next.setUTCDate(next.getUTCDate() + 14);
      break;
    case "monthly": {
      // keep the day-of-month stable, clamping short months
      const day = next.getUTCDate();
      next.setUTCDate(1);
      next.setUTCMonth(next.getUTCMonth() + 1);
      const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
      next.setUTCDate(Math.min(day, lastDay));
      break;
    }
    case "yearly":
      next.setUTCFullYear(next.getUTCFullYear() + 1);
      break;
    default:
      next.setUTCDate(next.getUTCDate() + 7);
  }

  return next;
}
