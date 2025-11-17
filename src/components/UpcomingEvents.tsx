import { EventCard } from "./EventCard";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "./LoadingSpinner";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { useEvents } from "@/hooks/useEvents";

export const UpcomingEvents = () => {
  const navigate = useNavigate();
  const { getUpcomingEvents, loading } = useEvents();
  const upcomingEvents = getUpcomingEvents(3);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Upcoming Events</h2>
        <Button variant="ghost" onClick={() => navigate(ROUTES.CALENDAR)} className="gap-2">
          View All <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      {upcomingEvents.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No upcoming events scheduled</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      )}
    </div>
  );
};
