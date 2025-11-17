import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameMonth, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";
import { Event } from "@/hooks/useEvents";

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

  const hasEvent = (date: Date) => {
    return events.some(event => isSameDay(new Date(event.date), date));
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
          const hasEvents = hasEvent(date);

          return (
            <button
              key={date.toISOString()}
              onClick={() => onSelectDate(date)}
              className={cn(
                "aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all",
                "hover:bg-accent hover:scale-105",
                isSelected && "bg-primary text-primary-foreground hover:bg-primary/90",
                isCurrentDay && !isSelected && "border-2 border-primary",
                !isSameMonth(date, currentDate) && "text-muted-foreground opacity-50"
              )}
            >
              <span className="text-sm font-medium">{format(date, "d")}</span>
              {hasEvents && (
                <div className={cn(
                  "absolute bottom-1 w-1 h-1 rounded-full",
                  isSelected ? "bg-primary-foreground" : "bg-primary"
                )} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
