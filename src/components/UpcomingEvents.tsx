import { EventCard } from "./EventCard";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "./LoadingSpinner";
import { ArrowRight, Calendar } from "lucide-react";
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
        <h2 className="text-lg sm:text-2xl font-bold">Upcoming Events</h2>
        <Button 
          variant="ghost" 
          size="sm"
          onClick={handleViewAll} 
          className="gap-1.5 sm:gap-2 text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3"
        >
          View All <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Button>
      </div>
      {upcomingEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center">
          <Calendar className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground text-sm sm:text-base">No upcoming events scheduled</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      )}
    </div>
  );
};
