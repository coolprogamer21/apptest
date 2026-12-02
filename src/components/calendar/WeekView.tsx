import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";
import { Clock, MapPin } from "lucide-react";
import { parseLocalDate } from "@/lib/date";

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
    return events.filter(event => isSameDay(parseLocalDate(event.date), date));
  };

  return (
    <div className="space-y-4">
      {/* Day selector pills */}
      <div className="md:hidden">
        <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-3 px-3 scrollbar-hide">
          {daysInWeek.map((date) => {
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const isCurrentDay = isToday(date);
            const dayEvents = getEventsForDay(date);

            return (
              <button
                key={date.toISOString()}
                onClick={() => onSelectDate(date)}
                className={cn(
                  "flex-shrink-0 w-[52px] rounded-2xl py-2.5 flex flex-col items-center transition-[transform,background-color,box-shadow] duration-150 ease-out tap-highlight-none",
                  "active:scale-95 motion-reduce:active:scale-100 motion-reduce:transition-none",
                  isSelected && "bg-primary text-primary-foreground shadow-md shadow-primary/25",
                  isCurrentDay && !isSelected && "bg-primary/10 ring-1 ring-primary/30",
                  !isSelected && !isCurrentDay && "bg-muted/50"
                )}
              >
                <span className={cn(
                  "text-[10px] font-semibold uppercase tracking-wide",
                  isSelected ? "text-primary-foreground/70" : "text-muted-foreground"
                )}>
                  {format(date, "EEE")}
                </span>
                <span className={cn(
                  "text-xl font-bold leading-tight",
                  isSelected && "text-primary-foreground"
                )}>
                  {format(date, "d")}
                </span>
                {dayEvents.length > 0 && (
                  <div className="flex gap-0.5 mt-1">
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

        {/* Selected day events */}
        {selectedDate && (
          <div className="mt-4 space-y-2">
            <h3 className="font-semibold text-sm text-muted-foreground px-1">
              {format(selectedDate, "EEEE, MMMM d")}
            </h3>
            {getEventsForDay(selectedDate).length > 0 ? (
              <div className="space-y-2">
                {getEventsForDay(selectedDate).map((event, i) => (
                  <Card key={event.id} className="border-l-4 border-l-primary overflow-hidden animate-fade-in-up motion-reduce:animate-none" style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}>
                    <CardContent className="p-3">
                      <p className="font-semibold text-sm">{event.title}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTime12Hour(event.time)}
                        </span>
                        {event.location && (
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {event.location}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm text-muted-foreground">No events for this day</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Desktop: Grid layout */}
      <div className="hidden md:grid md:grid-cols-7 gap-2">
        {daysInWeek.map((date) => {
          const isSelected = selectedDate && isSameDay(date, selectedDate);
          const isCurrentDay = isToday(date);
          const dayEvents = getEventsForDay(date);

          return (
            <Card
              key={date.toISOString()}
              className={cn(
                "cursor-pointer transition-[box-shadow,border-color] duration-150 ease-out hover:shadow-md overflow-hidden",
                isSelected && "ring-2 ring-primary shadow-md",
                isCurrentDay && !isSelected && "border-primary"
              )}
              onClick={() => onSelectDate(date)}
            >
              <CardContent className="p-3 space-y-2">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
                    {format(date, "EEE")}
                  </div>
                  <div className={cn(
                    "text-2xl font-bold mt-0.5",
                    isCurrentDay && "text-primary"
                  )}>
                    {format(date, "d")}
                  </div>
                </div>
                
                {dayEvents.length > 0 && (
                  <div className="space-y-1 pt-2 border-t border-border/50">
                    {dayEvents.slice(0, 3).map((event) => (
                      <div key={event.id} className="text-xs">
                        <span className="font-semibold text-primary">{formatTime12Hour(event.time)}</span>
                        <p className="text-muted-foreground truncate">{event.title}</p>
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-xs text-muted-foreground font-medium">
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
