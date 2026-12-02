import { format, isSameDay } from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { EventCard } from "@/components/EventCard";
import { Badge } from "@/components/ui/badge";
import { Event } from "@/hooks/useEvents";
import { CalendarDays } from "lucide-react";
import { parseLocalDate } from "@/lib/date";

interface DayViewProps {
  currentDate: Date;
  events: Event[];
}

export const DayView = ({ currentDate, events }: DayViewProps) => {
  const dayEvents = events.filter(event => isSameDay(parseLocalDate(event.date), currentDate));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-card rounded-2xl border border-border/50 p-4 shadow-sm">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-foreground">
            {format(currentDate, "EEEE")}
          </h3>
          <p className="text-sm text-muted-foreground">
            {format(currentDate, "MMMM d, yyyy")}
          </p>
        </div>
        <Badge variant="outline" className="text-xs font-semibold rounded-full px-3 py-1">
          {dayEvents.length} {dayEvents.length === 1 ? "Event" : "Events"}
        </Badge>
      </div>

      {dayEvents.length > 0 ? (
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          {dayEvents.map((event, i) => (
            <div key={event.id} className="animate-fade-in-up motion-reduce:animate-none" style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}>
              <EventCard event={event} />
            </div>
          ))}
        </div>
      ) : (
        <Card className="border-border/50">
          <CardContent className="py-12 sm:py-16 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
              <CalendarDays className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <p className="text-muted-foreground text-sm sm:text-base font-medium">
              No events scheduled
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
