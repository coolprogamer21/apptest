import { EventCard } from "./EventCard";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "./LoadingSpinner";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { useEvents } from "@/hooks/useEvents";
import { useHaptics } from "@/hooks/useHaptics";

export const UpcomingEvents = () => {
  const navigate = useNavigate();
  const { getUpcomingEvents, loading } = useEvents();
  const { impactFeedback } = useHaptics();
  const upcomingEvents = getUpcomingEvents(3);

  const handleViewAll = () => {
    impactFeedback("light");
    navigate(ROUTES.CALENDAR);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-bold">Upcoming Events</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleViewAll}
          className="gap-1.5 text-xs sm:text-sm h-8 px-3 rounded-full text-primary hover:text-primary"
        >
          View All <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
      {upcomingEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
            <CalendarDays className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">No upcoming events</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.map((event, i) => (
            <div
              key={event.id}
              className="animate-fade-in-up motion-reduce:animate-none"
              style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}
            >
              <EventCard event={event} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
