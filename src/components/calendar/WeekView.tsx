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
    <div className="space-y-3">
      {/* Mobile: Horizontal scrollable row for day selection */}
      <div className="md:hidden">
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {daysInWeek.map((date) => {
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const isCurrentDay = isToday(date);
            const dayEvents = getEventsForDay(date);

            return (
              <button
                key={date.toISOString()}
                onClick={() => onSelectDate(date)}
                className={cn(
                  "flex-shrink-0 w-14 rounded-xl p-2 flex flex-col items-center transition-all border-2",
                  "active:scale-95",
                  isSelected && "bg-primary text-primary-foreground border-primary",
                  isCurrentDay && !isSelected && "border-primary bg-primary/5",
                  !isSelected && !isCurrentDay && "border-transparent bg-muted/50"
                )}
              >
                <span className={cn(
                  "text-[10px] font-medium uppercase",
                  isSelected ? "text-primary-foreground/80" : "text-muted-foreground"
                )}>
                  {format(date, "EEE")}
                </span>
                <span className={cn(
                  "text-xl font-bold",
                  isSelected && "text-primary-foreground"
                )}>
                  {format(date, "d")}
                </span>
                {dayEvents.length > 0 && (
                  <div className={cn(
                    "flex gap-0.5 mt-1",
                  )}>
                    {dayEvents.slice(0, 3).map((event) => (
                      <div
                        key={event.id}
                        className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          isSelected ? "bg-primary-foreground" : "bg-primary"
                        )}
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Show selected day's events on mobile */}
        {selectedDate && (
          <div className="mt-4 space-y-2">
            <h3 className="font-semibold text-sm text-muted-foreground">
              {format(selectedDate, "EEEE, MMMM d")}
            </h3>
            {getEventsForDay(selectedDate).length > 0 ? (
              <div className="space-y-2">
                {getEventsForDay(selectedDate).map((event) => (
                  <Card key={event.id} className="border-l-4 border-l-primary">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{event.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatTime12Hour(event.time)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No events for this day
              </p>
            )}
          </div>
        )}
      </div>

      {/* Desktop: Grid layout */}
      <div className="hidden md:grid md:grid-cols-7 gap-3">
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
    </div>
  );
};
