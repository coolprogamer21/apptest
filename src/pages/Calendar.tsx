import { useState } from "react";
import { Layout } from "@/components/Layout";
import { CalendarHeader, CalendarView } from "@/components/calendar/CalendarHeader";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { WeekView } from "@/components/calendar/WeekView";
import { DayView } from "@/components/calendar/DayView";
import { addMonths, addWeeks, addDays, subMonths, subWeeks, subDays } from "date-fns";

// Mock event data - will be replaced with real data later
const mockEvents = [
  {
    id: "1",
    title: "Sunday Service",
    date: new Date(2024, 2, 24),
    time: "10:00 AM",
    location: "Main Sanctuary",
    category: "Worship",
    description: "Join us for our weekly worship service with inspiring messages and uplifting music."
  },
  {
    id: "2",
    title: "Bible Study Group",
    date: new Date(2024, 2, 26),
    time: "7:00 PM",
    location: "Room 101",
    category: "Study",
    description: "Deep dive into scripture with fellow believers in a supportive group setting."
  },
  {
    id: "3",
    title: "Youth Fellowship",
    date: new Date(2024, 2, 28),
    time: "6:00 PM",
    location: "Youth Center",
    category: "Fellowship",
    description: "Fun activities, games, and meaningful discussions for our youth community."
  },
  {
    id: "4",
    title: "Prayer Meeting",
    date: new Date(2024, 2, 27),
    time: "6:30 AM",
    location: "Prayer Room",
    category: "Prayer",
    description: "Start your day with prayer and fellowship."
  }
];

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [view, setView] = useState<CalendarView>("month");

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

  const handleRefresh = () => {
    // TODO: Implement data refresh
    console.log("Refreshing calendar data...");
  };

  return (
    <Layout title="Calendar">
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        <CalendarHeader
          currentDate={currentDate}
          view={view}
          onViewChange={setView}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onToday={handleToday}
          onRefresh={handleRefresh}
        />

        <div className="animate-fade-in">
          {view === "month" && (
            <CalendarGrid
              currentDate={currentDate}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              events={mockEvents}
            />
          )}
          {view === "week" && (
            <WeekView
              currentDate={currentDate}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              events={mockEvents}
            />
          )}
          {view === "day" && (
            <DayView
              currentDate={currentDate}
              events={mockEvents}
            />
          )}
        </div>
      </div>
    </Layout>
  );
}
