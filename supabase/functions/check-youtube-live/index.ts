import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// The channel handle - we'll resolve to channel ID via YouTube API
const YOUTUBE_CHANNEL_HANDLE = "@Williamsportassembly";

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const YOUTUBE_API_KEY = Deno.env.get('YOUTUBE_API_KEY');
    if (!YOUTUBE_API_KEY) {
      throw new Error('YOUTUBE_API_KEY is not configured');
    }

    // Step 1: Resolve channel handle to channel ID (cached approach - search for the channel)
    const channelUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(YOUTUBE_CHANNEL_HANDLE)}&type=channel&key=${YOUTUBE_API_KEY}`;
    const channelRes = await fetch(channelUrl);
    const channelData = await channelRes.json();

    if (!channelRes.ok) {
      throw new Error(`YouTube API channel lookup failed [${channelRes.status}]: ${JSON.stringify(channelData)}`);
    }

    const channelId = channelData.items?.[0]?.snippet?.channelId;
    if (!channelId) {
      return new Response(JSON.stringify({ 
        isLive: false, 
        error: 'Channel not found' 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Step 2: Search for active live streams on this channel
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&eventType=live&type=video&key=${YOUTUBE_API_KEY}`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();

    if (!searchRes.ok) {
      throw new Error(`YouTube API search failed [${searchRes.status}]: ${JSON.stringify(searchData)}`);
    }

    const liveVideos = searchData.items || [];
    const isLive = liveVideos.length > 0;

    const result: Record<string, unknown> = {
      isLive,
      channelId,
    };

    if (isLive) {
      const liveVideo = liveVideos[0];
      result.videoId = liveVideo.id.videoId;
      result.title = liveVideo.snippet.title;
      result.description = liveVideo.snippet.description;
      result.thumbnail = liveVideo.snippet.thumbnails?.high?.url || liveVideo.snippet.thumbnails?.default?.url;
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error checking YouTube live status:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ isLive: false, error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
