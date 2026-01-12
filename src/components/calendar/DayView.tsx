import { format, isSameDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EventCard } from "@/components/EventCard";
import { Badge } from "@/components/ui/badge";
import { Event } from "@/hooks/useEvents";
import { CalendarDays } from "lucide-react";

interface DayViewProps {
  currentDate: Date;
  events: Event[];
}

export const DayView = ({ currentDate, events }: DayViewProps) => {
  const dayEvents = events.filter(event => isSameDay(new Date(event.date), currentDate));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg sm:text-xl md:text-2xl">
            {format(currentDate, "EEEE")}
            <span className="block sm:inline sm:ml-2 text-muted-foreground font-normal text-base sm:text-lg md:text-xl">
              {format(currentDate, "MMMM d, yyyy")}
            </span>
          </CardTitle>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="text-xs">
              {dayEvents.length} {dayEvents.length === 1 ? "Event" : "Events"}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {dayEvents.length > 0 ? (
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          {dayEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 sm:py-12 text-center">
            <CalendarDays className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground text-sm sm:text-base">
              No events scheduled for this day
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
