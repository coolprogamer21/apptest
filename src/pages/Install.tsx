import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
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
    const handler = (e: Event) => { e.preventDefault(); setDeferredPrompt(e as BeforeInstallPromptEvent); };
    window.addEventListener("beforeinstallprompt", handler);
    if (window.matchMedia("(display-mode: standalone)").matches) setIsInstalled(true);
    return () => { window.removeEventListener("beforeinstallprompt", handler); };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setDeferredPrompt(null);
  };

  const benefits = [
    { title: "Quick Access", desc: "Launch from your home screen" },
    { title: "Offline Support", desc: "View events without internet" },
    { title: "Push Notifications", desc: "Get instant event alerts" },
    { title: "Native Experience", desc: "Full-screen, no browser UI" },
  ];

  return (
    <Layout title="Install App" showBottomNav={false}>
      <PageTransition>
        <div className="max-w-sm mx-auto px-4 py-12 space-y-8">
          {/* Hero */}
          <div className="flex flex-col items-center text-center space-y-4 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Smartphone className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold">Install the App</h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Get the best experience with offline access and push notifications.
            </p>
          </div>

          {/* Benefits */}
          <div className="space-y-3 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            {benefits.map((b, i) => (
              <div
                key={b.title}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-border/50 bg-card"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <CheckCircle className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{b.title}</p>
                  <p className="text-xs text-muted-foreground">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Install action */}
          <div className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
            {isInstalled ? (
              <div className="flex flex-col items-center text-center py-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <CheckCircle className="h-7 w-7 text-primary" />
                </div>
                <p className="font-semibold">Already Installed!</p>
                <p className="text-xs text-muted-foreground mt-1">Find it on your home screen</p>
              </div>
            ) : deferredPrompt ? (
              <Button onClick={handleInstall} className="w-full h-12 rounded-xl gap-2 font-medium shadow-lg shadow-primary/15" size="lg">
                <Download className="h-5 w-5" />
                Install Now
              </Button>
            ) : (
              <div className="text-center space-y-3 p-4 rounded-2xl bg-muted/30 border border-border/50">
                <p className="font-semibold text-sm">Manual Installation</p>
                <div className="text-xs text-muted-foreground space-y-1.5">
                  <p><strong>iPhone:</strong> Tap share → "Add to Home Screen"</p>
                  <p><strong>Android:</strong> Menu → "Install App"</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
}
