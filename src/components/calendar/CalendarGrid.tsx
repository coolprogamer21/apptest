import { useState } from "react";
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameMonth, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";
import { EventPopup } from "./EventPopup";
import { useHaptics } from "@/hooks/useHaptics";
import { parseLocalDate } from "@/lib/date";

interface CalendarGridProps {
  currentDate: Date;
  selectedDate?: Date;
  onSelectDate: (date: Date) => void;
  events: Event[];
}

export const CalendarGrid = ({ currentDate, selectedDate, onSelectDate, events }: CalendarGridProps) => {
  const [popupDate, setPopupDate] = useState<Date | null>(null);
  const [popupEvents, setPopupEvents] = useState<Event[]>([]);
  const [popupOpen, setPopupOpen] = useState(false);
  const { impactFeedback, selectionFeedback } = useHaptics();

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startDayOfWeek = monthStart.getDay();
  const emptyDays = Array(startDayOfWeek).fill(null);

  const getEventsForDay = (date: Date) => {
    return events.filter(event => isSameDay(parseLocalDate(event.date), date));
  };

  const handleDayClick = (date: Date, dayEvents: Event[]) => {
    selectionFeedback();
    onSelectDate(date);
    if (dayEvents.length > 0) {
      impactFeedback("light");
      setPopupDate(date);
      setPopupEvents(dayEvents);
      setPopupOpen(true);
    }
  };

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayLabelsShort = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <>
      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-border/50 bg-muted/30">
          {dayLabels.map((day, index) => (
            <div key={`${day}-${index}`} className="text-center py-2.5 sm:py-3">
              <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <span className="sm:hidden">{dayLabelsShort[index]}</span>
                <span className="hidden sm:inline">{day}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {emptyDays.map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square sm:min-h-[80px] md:min-h-[100px] border-b border-r border-border/20" />
          ))}
          {daysInMonth.map((date, index) => {
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const isCurrentDay = isToday(date);
            const dayEvents = getEventsForDay(date);
            const hasEvents = dayEvents.length > 0;

            return (
              <button
                key={date.toISOString()}
                onClick={() => handleDayClick(date, dayEvents)}
                className={cn(
                  "aspect-square sm:aspect-auto sm:min-h-[80px] md:min-h-[100px] flex flex-col items-center sm:items-start p-1 sm:p-2 relative transition-[transform,background-color] duration-150 ease-out border-b border-r border-border/20 tap-highlight-none",
                  "hover:bg-primary/5 active:scale-95 sm:active:scale-100 motion-reduce:active:scale-100 motion-reduce:transition-none",
                  isSelected && "bg-primary/10",
                  !isSameMonth(date, currentDate) && "text-muted-foreground opacity-50",
                  hasEvents && "cursor-pointer"
                )}
              >
                <span className={cn(
                  "text-xs sm:text-sm font-medium inline-flex items-center justify-center",
                  isCurrentDay && "bg-primary text-primary-foreground rounded-full w-6 h-6 sm:w-7 sm:h-7 text-[11px] sm:text-sm font-bold",
                  isSelected && !isCurrentDay && "bg-primary/20 text-primary rounded-full w-6 h-6 sm:w-7 sm:h-7 text-[11px] sm:text-sm"
                )}>
                  {format(date, "d")}
                </span>
                
                {/* Mobile: dot indicators */}
                {hasEvents && (
                  <div className="sm:hidden flex gap-0.5 mt-1">
                    {dayEvents.slice(0, 3).map((event) => (
                      <div
                        key={event.id}
                        className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          event.status === "cancelled" ? "bg-destructive" : "bg-primary"
                        )}
                      />
                    ))}
                    {dayEvents.length > 3 && (
                      <span className="text-[7px] text-muted-foreground font-bold">+{dayEvents.length - 3}</span>
                    )}
                  </div>
                )}

                {/* Desktop: event chips */}
                <div className="hidden sm:block w-full space-y-0.5 overflow-hidden mt-1">
                  {dayEvents.slice(0, 2).map((event) => (
                    <div
                      key={event.id}
                      className={cn(
                        "text-[10px] md:text-xs rounded-md px-1.5 py-0.5 truncate font-medium",
                        event.status === "cancelled"
                          ? "bg-destructive/15 text-destructive line-through"
                          : "bg-primary/15 text-primary"
                      )}
                      title={`${event.title} - ${formatTime12Hour(event.time)}`}
                    >
                      <span className="hidden md:inline">{formatTime12Hour(event.time)} </span>
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-[10px] text-muted-foreground font-medium pl-1">
                      +{dayEvents.length - 2} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <EventPopup
        date={popupDate}
        events={popupEvents}
        open={popupOpen}
        onOpenChange={setPopupOpen}
      />
    </>
  );
};
