import { format, isSameDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EventCard } from "@/components/EventCard";
import { Badge } from "@/components/ui/badge";
import { Event } from "@/hooks/useEvents";

interface DayViewProps {
  currentDate: Date;
  events: Event[];
}

export const DayView = ({ currentDate, events }: DayViewProps) => {
  const dayEvents = events.filter(event => isSameDay(new Date(event.date), currentDate));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            {format(currentDate, "EEEE, MMMM d, yyyy")}
          </CardTitle>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline">
              {dayEvents.length} {dayEvents.length === 1 ? "Event" : "Events"}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {dayEvents.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {dayEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No events scheduled for this day
          </CardContent>
        </Card>
      )}
    </div>
  );
};
