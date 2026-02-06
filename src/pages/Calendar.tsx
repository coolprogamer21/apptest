import { useState, useCallback } from "react";
import { Layout } from "@/components/Layout";
import { CalendarHeader, CalendarView } from "@/components/calendar/CalendarHeader";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { WeekView } from "@/components/calendar/WeekView";
import { DayView } from "@/components/calendar/DayView";
import { PullToRefresh } from "@/components/PullToRefresh";
import { PageTransition } from "@/components/PageTransition";
import { addMonths, addWeeks, addDays, subMonths, subWeeks, subDays } from "date-fns";
import { useEvents } from "@/hooks/useEvents";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [view, setView] = useState<CalendarView>("month");
  const { events, loading, refetch } = useEvents({ includeStarted: true });

  const handlePrevious = () => {
    switch (view) {
      case "month":
        setCurrentDate(subMonths(currentDate, 1));
        break;
      case "week":
        setCurrentDate(subWeeks(currentDate, 1));
        break;
      case "day":
        setCurrentDate(subDays(currentDate, 1));
        break;
    }
  };

  const handleNext = () => {
    switch (view) {
      case "month":
        setCurrentDate(addMonths(currentDate, 1));
        break;
      case "week":
        setCurrentDate(addWeeks(currentDate, 1));
        break;
      case "day":
        setCurrentDate(addDays(currentDate, 1));
        break;
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const handleRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  if (loading) {
    return (
      <Layout title="Calendar">
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout title="Calendar">
      <PageTransition>
        <PullToRefresh onRefresh={handleRefresh} className="h-full">
          <div className="max-w-screen-xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
          <div className="animate-fade-in">
            <CalendarHeader
              currentDate={currentDate}
              view={view}
              onViewChange={setView}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onToday={handleToday}
              onRefresh={handleRefresh}
            />
          </div>

          <div className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            {view === "month" && (
              <CalendarGrid
                currentDate={currentDate}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                events={events}
              />
            )}
            {view === "week" && (
              <WeekView
                currentDate={currentDate}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                events={events}
              />
            )}
            {view === "day" && (
              <DayView
                currentDate={currentDate}
                events={events}
              />
            )}
          </div>
          </div>
        </PullToRefresh>
      </PageTransition>
    </Layout>
  );
}
