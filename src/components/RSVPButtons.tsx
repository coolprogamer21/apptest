import { Check, HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRSVP, RSVPStatus } from "@/hooks/useRSVP";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useHaptics } from "@/hooks/useHaptics";

interface RSVPButtonsProps {
  eventId: string;
  className?: string;
}

export const RSVPButtons = ({ eventId, className }: RSVPButtonsProps) => {
  const { user } = useAuth();
  const { userRSVP, rsvpCounts, loading, submitRSVP, cancelRSVP } = useRSVP(eventId);
  const { impactFeedback, selectionFeedback } = useHaptics();

  if (!user) {
    return (
      <div className={cn("text-center text-sm text-muted-foreground py-3", className)}>
        Log in to RSVP for this event
      </div>
    );
  }

  const handleRSVP = (status: RSVPStatus) => {
    selectionFeedback();
    if (userRSVP?.status === status) {
      cancelRSVP();
    } else {
      submitRSVP(status);
    }
  };

  const buttons: { status: RSVPStatus; label: string; icon: typeof Check; activeClass: string }[] = [
    { status: "attending", label: "Going", icon: Check, activeClass: "bg-green-500/20 text-green-600 border-green-500/50 dark:text-green-400" },
    { status: "maybe", label: "Maybe", icon: HelpCircle, activeClass: "bg-yellow-500/20 text-yellow-600 border-yellow-500/50 dark:text-yellow-400" },
    { status: "declined", label: "Can't Go", icon: X, activeClass: "bg-red-500/20 text-red-600 border-red-500/50 dark:text-red-400" },
  ];

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">RSVP</span>
        <span className="text-xs text-muted-foreground">
          {rsvpCounts.attending} going · {rsvpCounts.maybe} maybe
        </span>
      </div>
      <div className="flex gap-2">
        {buttons.map(({ status, label, icon: Icon, activeClass }) => (
          <Button
            key={status}
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => handleRSVP(status)}
            className={cn(
              "flex-1 gap-1.5",
              userRSVP?.status === status && activeClass
            )}
          >
            <Icon
              className={cn(
                "h-3.5 w-3.5",
                userRSVP?.status === status && "animate-pop motion-reduce:animate-none"
              )}
            />
            <span className="text-xs">{label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
};
