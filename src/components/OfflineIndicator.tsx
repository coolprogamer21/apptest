import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { WifiOff } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const OfflineIndicator = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed left-0 right-0 z-40 px-4 animate-fade-in-up motion-reduce:animate-none"
      style={{ bottom: "calc(var(--safe-area-bottom) + 5.25rem)" }}
    >
      <Alert variant="destructive" className="max-w-md mx-auto shadow-lg">
        <WifiOff className="h-4 w-4" />
        <AlertDescription>
          You're offline. Changes will sync when you're back online.
        </AlertDescription>
      </Alert>
    </div>
  );
};
