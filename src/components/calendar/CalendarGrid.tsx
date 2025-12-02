import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameMonth, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { Event } from "@/hooks/useEvents";
import { formatTime12Hour } from "@/lib/formatTime";

interface CalendarGridProps {
  currentDate: Date;
  selectedDate?: Date;
  onSelectDate: (date: Date) => void;
  events: Event[];
}

export const CalendarGrid = ({ currentDate, selectedDate, onSelectDate, events }: CalendarGridProps) => {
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

  return (
    <div className="space-y-4">
      {/* Day headers */}
      <div className="grid grid-cols-7 gap-2 text-center">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="text-sm font-semibold text-muted-foreground py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-2">
        {emptyDays.map((_, index) => (
          <div key={`empty-${index}`} className="aspect-square" />
        ))}
        {daysInMonth.map((date) => {
          const isSelected = selectedDate && isSameDay(date, selectedDate);
          const isCurrentDay = isToday(date);
          const dayEvents = getEventsForDay(date);

          return (
            <button
              key={date.toISOString()}
              onClick={() => onSelectDate(date)}
              className={cn(
                "min-h-[80px] md:min-h-[100px] rounded-lg flex flex-col items-start p-1 md:p-2 relative transition-all border",
                "hover:bg-accent",
                isSelected && "bg-primary/10 border-primary",
                isCurrentDay && !isSelected && "border-2 border-primary",
                !isSelected && !isCurrentDay && "border-border",
                !isSameMonth(date, currentDate) && "text-muted-foreground opacity-50"
              )}
            >
              <span className={cn(
                "text-sm font-medium mb-1",
                isCurrentDay && "bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center"
              )}>
                {format(date, "d")}
              </span>
              <div className="w-full space-y-0.5 overflow-hidden">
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
  );
};
