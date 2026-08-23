import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const YOUTUBE_CHANNEL_HANDLE = "Williamsportassembly";

// Cached across warm invocations to keep quota usage low
let cachedChannelId: string | null = null;
let cachedUploadsPlaylistId: string | null = null;

interface VideoInfo {
  isLive: boolean;
  videoId?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
}

async function ytFetch(path: string, params: Record<string, string>, key: string) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  url.searchParams.set('key', key);
  const res = await fetch(url.toString());
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`YouTube ${path} failed [${res.status}]: ${JSON.stringify(data)}`);
  }
  return data;
}

/** Resolve channel id + uploads playlist (1 quota unit, cached). */
async function resolveChannel(key: string) {
  if (cachedChannelId && cachedUploadsPlaylistId) return;

  let data = await ytFetch('channels', {
    part: 'contentDetails',
    forHandle: `@${YOUTUBE_CHANNEL_HANDLE}`,
  }, key);

  if (!data.items?.length) {
    // Older API fallback
    data = await ytFetch('channels', {
      part: 'contentDetails',
      forUsername: YOUTUBE_CHANNEL_HANDLE,
    }, key);
  }

  if (!data.items?.length) {
    // Last resort: search (expensive, but only on cold miss)
    const search = await ytFetch('search', {
      part: 'snippet',
      q: `@${YOUTUBE_CHANNEL_HANDLE}`,
      type: 'channel',
      maxResults: '1',
    }, key);
    const id = search.items?.[0]?.snippet?.channelId;
    if (!id) throw new Error('Channel not found');
    cachedChannelId = id;
    cachedUploadsPlaylistId = 'UU' + id.slice(2);
    return;
  }

  cachedChannelId = data.items[0].id;
  cachedUploadsPlaylistId = data.items[0].contentDetails?.relatedPlaylists?.uploads
    ?? 'UU' + String(data.items[0].id).slice(2);
}

/** Inspect specific video ids and return the first one that is actively live. */
async function inspectVideos(ids: string[], key: string): Promise<VideoInfo | null> {
  if (!ids.length) return null;
  const data = await ytFetch('videos', {
    part: 'snippet,liveStreamingDetails',
    id: ids.slice(0, 20).join(','),
  }, key);

  for (const item of data.items || []) {
    const details = item.liveStreamingDetails;
    const broadcast = item.snippet?.liveBroadcastContent;
    // Live while a stream has actually started and has not ended yet.
    const isLive =
      broadcast === 'live' ||
      (!!details?.actualStartTime && !details?.actualEndTime);
    if (isLive) {
      return {
        isLive: true,
        videoId: item.id,
        title: item.snippet?.title,
        description: item.snippet?.description,
        thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url,
      };
    }
  }
  return null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const YOUTUBE_API_KEY = Deno.env.get('YOUTUBE_API_KEY');
    if (!YOUTUBE_API_KEY) {
      throw new Error('YOUTUBE_API_KEY is not configured');
    }

    // Client may pass the video it is currently watching so we can confirm
    // cheaply that the stream is still running (1 quota unit).
    let knownVideoId: string | undefined;
    if (req.method === 'POST') {
      try {
        const body = await req.json();
        knownVideoId = body?.videoId || undefined;
      } catch {
        // no body
      }
    }

    if (knownVideoId) {
      const confirmed = await inspectVideos([knownVideoId], YOUTUBE_API_KEY);
      if (confirmed) {
        return new Response(JSON.stringify({ ...confirmed, channelId: cachedChannelId }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    await resolveChannel(YOUTUBE_API_KEY);

    // Recent uploads include the active live broadcast (1 quota unit)
    const playlist = await ytFetch('playlistItems', {
      part: 'contentDetails',
      playlistId: cachedUploadsPlaylistId!,
      maxResults: '8',
    }, YOUTUBE_API_KEY);

    const ids: string[] = (playlist.items || [])
      .map((i: any) => i.contentDetails?.videoId)
      .filter(Boolean);

    let live = await inspectVideos(ids, YOUTUBE_API_KEY);

    // Fallback: some broadcasts don't surface in uploads immediately
    if (!live) {
      const search = await ytFetch('search', {
        part: 'snippet',
        channelId: cachedChannelId!,
        eventType: 'live',
        type: 'video',
        maxResults: '1',
      }, YOUTUBE_API_KEY);
      const searchIds = (search.items || []).map((i: any) => i.id?.videoId).filter(Boolean);
      live = await inspectVideos(searchIds, YOUTUBE_API_KEY);
    }

    return new Response(
      JSON.stringify(live ?? { isLive: false, channelId: cachedChannelId }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error checking YouTube live status:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ isLive: false, error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
