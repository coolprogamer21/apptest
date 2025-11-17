import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, Clock, MapPin, Users, Edit } from "lucide-react";
import { format } from "date-fns";
import { getEventEditRoute } from "@/lib/routes";

// Mock event data - will be replaced with real data later
const mockEvent = {
  id: "1",
  title: "Sunday Service",
  date: new Date(2024, 2, 24),
  time: "10:00 AM - 12:00 PM",
  location: "Main Sanctuary",
  category: "Worship",
  description: "Join us for our weekly worship service featuring inspiring messages, uplifting music, and a time of fellowship with our church community. All are welcome to attend and experience the joy of worship together.",
  attendeeCount: 150
};

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // TODO: Replace with actual admin role check
  const isAdmin = false;

  // TODO: Fetch actual event data based on id
  const event = mockEvent;

  return (
    <Layout showBottomNav={false}>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <Card className="animate-fade-in">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-3xl">{event.title}</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-base px-3 py-1">
                  {event.category}
                </Badge>
                {isAdmin && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(getEventEditRoute(event.id))}
                    className="gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <div className="font-medium">Date</div>
                  <div className="text-muted-foreground">
                    {format(event.date, "EEEE, MMMM d, yyyy")}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <div className="font-medium">Time</div>
                  <div className="text-muted-foreground">{event.time}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <div className="font-medium">Location</div>
                  <div className="text-muted-foreground">{event.location}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <div className="font-medium">Expected Attendance</div>
                  <div className="text-muted-foreground">
                    {event.attendeeCount} people
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h3 className="font-semibold text-lg mb-2">About This Event</h3>
              <p className="text-muted-foreground leading-relaxed">
                {event.description}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
