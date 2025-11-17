import { EventCard } from "./EventCard";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

// Mock data - will be replaced with real data later
const mockEvents = [
  {
    id: "1",
    title: "Sunday Service",
    date: new Date(2024, 2, 24),
    time: "10:00 AM - 12:00 PM",
    location: "Main Sanctuary",
    category: "Worship",
    description: "Join us for our weekly worship service with inspiring messages and uplifting music."
  },
  {
    id: "2",
    title: "Bible Study Group",
    date: new Date(2024, 2, 26),
    time: "7:00 PM - 8:30 PM",
    location: "Room 101",
    category: "Study",
    description: "Deep dive into scripture with fellow believers in a supportive group setting."
  },
  {
    id: "3",
    title: "Youth Fellowship",
    date: new Date(2024, 2, 28),
    time: "6:00 PM - 8:00 PM",
    location: "Youth Center",
    category: "Fellowship",
    description: "Fun activities, games, and meaningful discussions for our youth community."
  }
];

export const UpcomingEvents = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Upcoming Events</h2>
        <Button 
          variant="ghost" 
          onClick={() => navigate(ROUTES.CALENDAR)}
          className="gap-2"
        >
          View All
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mockEvents.map((event) => (
          <EventCard key={event.id} {...event} />
        ))}
      </div>
    </div>
  );
};
