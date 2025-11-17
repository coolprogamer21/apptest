import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, CheckCircle, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function Install() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === "accepted") {
      setIsInstalled(true);
    }

    setDeferredPrompt(null);
  };

  return (
    <Layout title="Install App" showBottomNav={false}>
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
            <Smartphone className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold">Install Williamsport AG</h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Get the best experience by installing our app on your device. Works offline and feels like a native app!
          </p>
        </div>

        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle>Benefits of Installing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Quick Access</p>
                <p className="text-sm text-muted-foreground">
                  Launch directly from your home screen like any other app
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Offline Support</p>
                <p className="text-sm text-muted-foreground">
                  View previously loaded events even without internet connection
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Push Notifications</p>
                <p className="text-sm text-muted-foreground">
                  Get notified instantly about new and updated events
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Native Experience</p>
                <p className="text-sm text-muted-foreground">
                  Full-screen app without browser UI for immersive experience
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardContent className="pt-6">
            {isInstalled ? (
              <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
                  <CheckCircle className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-lg">Already Installed!</p>
                  <p className="text-sm text-muted-foreground">
                    You can find the app on your home screen
                  </p>
                </div>
              </div>
            ) : deferredPrompt ? (
              <div className="space-y-4">
                <Button onClick={handleInstall} className="w-full gap-2" size="lg">
                  <Download className="h-5 w-5" />
                  Install Now
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Click the button above to install the app
                </p>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <p className="font-medium">Manual Installation</p>
                <div className="text-sm text-muted-foreground space-y-2">
                  <p><strong>On iPhone:</strong> Tap the share button and select "Add to Home Screen"</p>
                  <p><strong>On Android:</strong> Open the browser menu and select "Install App" or "Add to Home Screen"</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
