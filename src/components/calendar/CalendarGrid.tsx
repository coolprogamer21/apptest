import { useState } from "react";
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameMonth, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";
import { EventPopup } from "./EventPopup";
import { useHaptics } from "@/hooks/useHaptics";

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

  // Get the day of week for the first day (0 = Sunday)
  const startDayOfWeek = monthStart.getDay();
  
  // Add empty cells for days before the month starts
  const emptyDays = Array(startDayOfWeek).fill(null);

  const getEventsForDay = (date: Date) => {
    return events.filter(event => isSameDay(new Date(event.date), date));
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

  return (
    <>
      <div className="space-y-2 sm:space-y-4">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-2 text-center">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
            <div key={`${day}-${index}`} className="text-[10px] sm:text-sm font-semibold text-muted-foreground py-1 sm:py-2">
              <span className="sm:hidden">{day}</span>
              <span className="hidden sm:inline">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][index]}</span>
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-2">
          {emptyDays.map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square sm:min-h-[80px] md:min-h-[100px]" />
          ))}
          {daysInMonth.map((date) => {
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const isCurrentDay = isToday(date);
            const dayEvents = getEventsForDay(date);
            const hasEvents = dayEvents.length > 0;

            return (
              <button
                key={date.toISOString()}
                onClick={() => handleDayClick(date, dayEvents)}
                className={cn(
                  "aspect-square sm:aspect-auto sm:min-h-[80px] md:min-h-[100px] rounded-md sm:rounded-lg flex flex-col items-center sm:items-start p-0.5 sm:p-2 relative transition-all border",
                  "hover:bg-accent active:scale-95 sm:active:scale-100",
                  isSelected && "bg-primary/10 border-primary",
                  isCurrentDay && !isSelected && "border-2 border-primary",
                  !isSelected && !isCurrentDay && "border-border",
                  !isSameMonth(date, currentDate) && "text-muted-foreground opacity-50",
                  hasEvents && "cursor-pointer"
                )}
              >
                <span className={cn(
                  "text-xs sm:text-sm font-medium",
                  isCurrentDay && "bg-primary text-primary-foreground rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center text-[10px] sm:text-sm"
                )}>
                  {format(date, "d")}
                </span>
                
                {/* Mobile: Just show dot indicators */}
                {hasEvents && (
                  <div className="sm:hidden flex gap-0.5 mt-0.5">
                    {dayEvents.slice(0, 3).map((event, i) => (
                      <div
                        key={event.id}
                        className="w-1 h-1 rounded-full bg-primary"
                      />
                    ))}
                    {dayEvents.length > 3 && (
                      <span className="text-[8px] text-muted-foreground">+</span>
                    )}
                  </div>
                )}

                {/* Desktop: Show event titles */}
                <div className="hidden sm:block w-full space-y-0.5 overflow-hidden mt-1">
                  {dayEvents.slice(0, 2).map((event) => (
                    <div
                      key={event.id}
                      className="text-[10px] md:text-xs bg-primary/20 text-primary rounded px-1 py-0.5 truncate"
                      title={`${event.title} - ${formatTime12Hour(event.time)}`}
                    >
                      <span className="hidden md:inline">{formatTime12Hour(event.time)} </span>
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-[10px] text-muted-foreground">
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
