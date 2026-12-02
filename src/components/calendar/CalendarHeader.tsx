import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";
import { SPRING_SOFT } from "@/lib/motion";

export type CalendarView = "month" | "week" | "day";

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onRefresh?: () => void;
}

export const CalendarHeader = ({
  currentDate,
  view,
  onViewChange,
  onPrevious,
  onNext,
  onToday,
  onRefresh
}: CalendarHeaderProps) => {
  const { impactFeedback, selectionFeedback } = useHaptics();
  const shouldReduceMotion = useReducedMotion();

  const getDateDisplay = () => {
    switch (view) {
      case "month":
        return format(currentDate, "MMMM yyyy");
      case "week":
        return format(currentDate, "MMM d, yyyy");
      case "day":
        return format(currentDate, "EEE, MMM d");
    }
  };

  const handlePrevious = () => {
    impactFeedback("light");
    onPrevious();
  };

  const handleNext = () => {
    impactFeedback("light");
    onNext();
  };

  const handleToday = () => {
    impactFeedback("medium");
    onToday();
  };

  const handleRefresh = () => {
    impactFeedback("light");
    onRefresh?.();
  };

  const handleViewChange = (v: CalendarView) => {
    selectionFeedback();
    onViewChange(v);
  };

  const views: { value: CalendarView; label: string }[] = [
    { value: "month", label: "Month" },
    { value: "week", label: "Week" },
    { value: "day", label: "Day" },
  ];

  return (
    <div className="space-y-4">
      {/* Top row: date + navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handlePrevious} className="h-9 w-9 rounded-full">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-lg sm:text-xl font-bold text-foreground min-w-[160px] text-center">
            {getDateDisplay()}
          </h2>
          <Button variant="ghost" size="icon" onClick={handleNext} className="h-9 w-9 rounded-full">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="h-8 px-3 text-xs font-semibold rounded-full border-primary/30 text-primary hover:bg-primary/10"
          >
            Today
          </Button>
          {onRefresh && (
            <Button variant="ghost" size="icon" onClick={handleRefresh} className="h-8 w-8 rounded-full">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* View switcher - pill style */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center bg-muted rounded-full p-1 gap-0.5">
          {views.map((v) => (
            <button
              key={v.value}
              onClick={() => handleViewChange(v.value)}
              className="relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium tap-highlight-none transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {view === v.value && (
                <motion.span
                  layoutId="calendar-view-pill"
                  className="absolute inset-0 rounded-full bg-primary shadow-sm"
                  transition={shouldReduceMotion ? { duration: 0 } : SPRING_SOFT}
                />
              )}
              <span
                className={cn(
                  "relative z-10 transition-colors duration-150",
                  view === v.value
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {v.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
