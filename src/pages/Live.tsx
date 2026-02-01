import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Radio, ExternalLink, RefreshCw } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@Williamsportassembly";
const YOUTUBE_CHANNEL_ID = "UCwYour_Channel_ID"; // Replace with actual channel ID if using API

export default function Live() {
  const [isLive, setIsLive] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // For now, we'll show a simple page that links to the YouTube channel
  // In the future, you could integrate YouTube Data API to check live status
  // and embed the livestream directly

  const openYouTube = () => {
    window.open(YOUTUBE_CHANNEL_URL, "_blank", "noopener,noreferrer");
  };

  const checkLiveStatus = async () => {
    setIsLoading(true);
    // Simulate checking - in production, you'd call YouTube Data API
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  useEffect(() => {
    checkLiveStatus();
  }, []);

  return (
    <Layout title="Watch Live">
      <div className="max-w-screen-xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="space-y-6">
          {/* Hero Card */}
          <Card className="overflow-hidden">
            <div className="relative bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 p-6 sm:p-8">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-primary/20 flex items-center justify-center">
                    <Radio className="w-10 h-10 sm:w-12 sm:h-12 text-primary" />
                  </div>
                  {/* Pulsing live indicator */}
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-destructive flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    Williamsport Assembly
                  </h2>
                  <p className="text-muted-foreground text-sm sm:text-base max-w-md">
                    Watch our live services and connect with our congregation from anywhere.
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="p-4 sm:p-6 space-y-4">
              {/* Watch Button */}
              <Button 
                onClick={openYouTube}
                className="w-full h-12 text-base gap-2"
                size="lg"
              >
                <Radio className="w-5 h-5" />
                Watch on YouTube
                <ExternalLink className="w-4 h-4" />
              </Button>

              {/* Refresh Status */}
              <Button
                variant="outline"
                onClick={checkLiveStatus}
                disabled={isLoading}
                className="w-full gap-2"
              >
                {isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                Check Live Status
              </Button>
            </CardContent>
          </Card>

          {/* Service Times Info */}
          <Card>
            <CardContent className="p-4 sm:p-6">
              <h3 className="font-semibold text-foreground mb-3">Regular Service Times</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>Sunday Morning</span>
                  <span className="font-medium text-foreground">10:30 AM</span>
                </div>
                <div className="flex justify-between">
                  <span>Wednesday Evening</span>
                  <span className="font-medium text-foreground">7:00 PM</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="bg-muted/50">
            <CardContent className="p-4 sm:p-6">
              <h3 className="font-semibold text-foreground mb-2">Tips for Watching</h3>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Subscribe to our channel to get notified when we go live</li>
                <li>Join the live chat to connect with other viewers</li>
                <li>Watch previous services in our video archive</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
