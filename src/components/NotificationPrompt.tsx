import { useState, useEffect } from "react";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { usePushNotifications } from "@/hooks/usePushNotifications";

export const NotificationPrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false);
  const { permission, subscribe, loading } = usePushNotifications();

  useEffect(() => {
    // Show prompt after a delay if permission is default
    const timer = setTimeout(() => {
      if (permission === 'default') {
        setShowPrompt(true);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [permission]);

  const handleEnable = async () => {
    const success = await subscribe();
    if (success) {
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Remember dismissal in localStorage
    localStorage.setItem('notification-prompt-dismissed', 'true');
  };

  // Don't show if already dismissed
  if (localStorage.getItem('notification-prompt-dismissed') === 'true') {
    return null;
  }

  if (!showPrompt || permission !== 'default') {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <Card className="max-w-md w-full animate-scale-in shadow-2xl">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle>Stay Updated</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDismiss}
              aria-label="Dismiss notification prompt"
              className="-mr-2 -mt-1 h-10 w-10 shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardDescription>
            Get notified about new events, updates, and important announcements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={handleEnable}
            disabled={loading}
            className="w-full"
          >
            Enable Notifications
          </Button>
          <Button
            variant="outline"
            onClick={handleDismiss}
            className="w-full"
          >
            Maybe Later
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
