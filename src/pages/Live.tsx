import { useState, useEffect, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Radio, ExternalLink, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { PageTransition } from "@/components/PageTransition";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@Williamsportassembly";

interface LiveStatus {
  isLive: boolean;
  channelId?: string;
  videoId?: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  error?: string;
}

const fetchLiveStatus = async (videoId?: string): Promise<LiveStatus> => {
  const { data, error } = await supabase.functions.invoke("check-youtube-live", {
    body: videoId ? { videoId } : {},
  });
  if (error) throw error;
  return data as LiveStatus;
};

export default function Live() {
  // Remember the stream we are watching so each poll can cheaply confirm
  // it is still running instead of re-discovering it.
  const currentVideoId = useRef<string | undefined>(undefined);

  const { data: liveStatus, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["youtube-live-status"],
    queryFn: async () => {
      const result = await fetchLiveStatus(currentVideoId.current);
      currentVideoId.current = result.isLive ? result.videoId : undefined;
      return result;
    },
    refetchInterval: 30000, // poll every 30 seconds
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
    staleTime: 0,
    retry: 2,
  });

  const isLive = liveStatus?.isLive ?? false;
  // Only show the checking state on the very first load / manual refresh,
  // so background polls don't flicker the UI while a stream is playing.
  const loading = isLoading;
  const checking = isFetching;


  return (
    <Layout title="Watch Live">
      <PageTransition>
        <div className="max-w-screen-xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          <div className="space-y-6">
            {/* Hero Card */}
            <Card className="overflow-hidden animate-fade-in">
              <div className={`relative p-6 sm:p-8 transition-colors duration-500 ${
                isLive 
                  ? "bg-gradient-to-br from-destructive/20 via-destructive/10 to-secondary/20" 
                  : "bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20"
              }`}>
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-colors duration-500 ${
                      isLive ? "bg-destructive/20" : "bg-primary/20"
                    }`}>
                      {isLive ? (
                        <Wifi className="w-10 h-10 sm:w-12 sm:h-12 text-destructive" />
                      ) : (
                        <WifiOff className="w-10 h-10 sm:w-12 sm:h-12 text-muted-foreground" />
                      )}
                    </div>
                    {/* Live indicator dot */}
                    <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center transition-colors duration-500 ${
                      isLive ? "bg-destructive" : "bg-muted-foreground"
                    }`}>
                      <div className={`w-3 h-3 rounded-full bg-white ${isLive ? "animate-pulse" : ""}`} />
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                      Williamsport Assembly
                    </h2>
                    <div className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-500 ${
                      isLive 
                        ? "bg-destructive text-destructive-foreground" 
                        : "bg-muted text-muted-foreground"
                    }`}>
                      <div className={`w-2 h-2 rounded-full ${
                        isLive ? "bg-white animate-pulse" : "bg-muted-foreground"
                      }`} />
                      {loading ? "Checking..." : isLive ? "LIVE NOW" : "OFFLINE"}
                    </div>
                  </div>

                  {isLive && liveStatus?.title && (
                    <p className="text-sm text-muted-foreground max-w-md animate-fade-in">
                      {liveStatus.title}
                    </p>
                  )}
                </div>
              </div>

              <CardContent className="p-4 sm:p-6 space-y-4">
                {/* Embedded YouTube Player when live */}
                {isLive && liveStatus?.videoId && (
                  <div className="animate-fade-in-up rounded-lg overflow-hidden aspect-video">
                    <iframe
                      src={`https://www.youtube.com/embed/${liveStatus.videoId}?autoplay=1&rel=0`}
                      title={liveStatus.title || "Live Stream"}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}

                {/* Watch Button */}
                <a
                  href={isLive && liveStatus?.videoId 
                    ? `https://www.youtube.com/watch?v=${liveStatus.videoId}` 
                    : YOUTUBE_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center w-full h-12 text-base gap-2 rounded-md font-medium transition-colors ${
                    isLive
                      ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  }`}
                >
                  <Radio className="w-5 h-5" />
                  {isLive ? "Watch Live on YouTube" : "Visit YouTube Channel"}
                  <ExternalLink className="w-4 h-4" />
                </a>

                {/* Refresh Status */}
                <Button
                  variant="outline"
                  onClick={() => refetch()}
                  disabled={loading}
                  className="w-full gap-2"
                >
                  {loading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  Check Live Status
                </Button>
              </CardContent>
            </Card>

            {/* Service Times Info */}
            <Card className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
              <CardContent className="p-4 sm:p-6">
                <h3 className="font-semibold text-foreground mb-3">Regular service time</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Sunday Morning</span>
                    <span className="font-medium text-foreground">9:45 AM</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
}
