import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";

interface WeekViewProps {
  currentDate: Date;
  selectedDate?: Date;
  onSelectDate: (date: Date) => void;
  events: Event[];
}

export const WeekView = ({ currentDate, selectedDate, onSelectDate, events }: WeekViewProps) => {
  const weekStart = startOfWeek(currentDate);
  const weekEnd = endOfWeek(currentDate);
  const daysInWeek = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getEventsForDay = (date: Date) => {
    return events.filter(event => isSameDay(new Date(event.date), date));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
      {daysInWeek.map((date) => {
        const isSelected = selectedDate && isSameDay(date, selectedDate);
        const isCurrentDay = isToday(date);
        const dayEvents = getEventsForDay(date);

        return (
          <Card
            key={date.toISOString()}
            className={cn(
              "cursor-pointer transition-all hover:shadow-md",
              isSelected && "ring-2 ring-primary",
              isCurrentDay && "border-primary"
            )}
            onClick={() => onSelectDate(date)}
          >
            <CardContent className="p-3 space-y-2">
              <div className="text-center">
                <div className="text-xs text-muted-foreground font-medium">
                  {format(date, "EEE")}
                </div>
                <div className={cn(
                  "text-2xl font-bold",
                  isCurrentDay && "text-primary"
                )}>
                  {format(date, "d")}
                </div>
              </div>
              
              {dayEvents.length > 0 && (
                <div className="space-y-1 pt-2 border-t">
                  {dayEvents.slice(0, 3).map((event) => (
                    <div key={event.id} className="text-xs truncate">
                      <span className="font-medium">{formatTime12Hour(event.time)}</span>
                      <p className="text-muted-foreground truncate">{event.title}</p>
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-muted-foreground">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
