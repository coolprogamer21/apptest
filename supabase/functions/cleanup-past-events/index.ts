import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-api-key",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate API key
    const apiKey = req.headers.get("x-api-key");
    const expectedKey = Deno.env.get("PUSH_NOTIFICATION_API_KEY");

    if (!apiKey || apiKey !== expectedKey) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const now = new Date().toISOString();

    // Delete events whose date+time have passed
    // Using service role bypasses RLS; DELETE does not trigger the push notification trigger (which only fires on INSERT/UPDATE)
    const { data, error } = await supabase
      .from("events")
      .delete()
      .lt("date", now.split("T")[0]) // events with date before today are definitely past
      .select("id, title");

    if (error) {
      console.error("Error deleting past events:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Also delete events from today where the time has passed
    const todayDate = now.split("T")[0];
    const currentTime = now.split("T")[1].substring(0, 8); // HH:MM:SS

    const { data: todayData, error: todayError } = await supabase
      .from("events")
      .delete()
      .eq("date", todayDate)
      .lt("time", currentTime)
      .select("id, title");

    if (todayError) {
      console.error("Error deleting today's past events:", todayError);
    }

    const totalDeleted = (data?.length || 0) + (todayData?.length || 0);
    console.log(`Cleanup complete: ${totalDeleted} past events deleted`);

    return new Response(
      JSON.stringify({
        deleted: totalDeleted,
        events: [...(data || []), ...(todayData || [])],
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Cleanup error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
