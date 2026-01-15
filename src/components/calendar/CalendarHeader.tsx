import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { useHaptics } from "@/hooks/useHaptics";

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

  const handleViewChange = (v: string) => {
    selectionFeedback();
    onViewChange(v as CalendarView);
  };

  return (
    <div className="space-y-3">
      {/* Date display at top on mobile for prominence */}
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center sm:text-left">
        {getDateDisplay()}
      </h2>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Navigation controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="outline" size="icon" onClick={handlePrevious} className="h-9 w-9">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={handleToday} className="h-9 px-3 text-sm">
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={handleNext} className="h-9 w-9">
            <ChevronRight className="h-4 w-4" />
          </Button>
          {onRefresh && (
            <Button variant="ghost" size="icon" onClick={handleRefresh} className="h-9 w-9">
              <RefreshCw className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* View switcher tabs */}
        <Tabs value={view} onValueChange={handleViewChange}>
          <TabsList className="h-9">
            <TabsTrigger value="month" className="text-xs sm:text-sm px-2 sm:px-3">
              Month
            </TabsTrigger>
            <TabsTrigger value="week" className="text-xs sm:text-sm px-2 sm:px-3">
              Week
            </TabsTrigger>
            <TabsTrigger value="day" className="text-xs sm:text-sm px-2 sm:px-3">
              Day
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
};
