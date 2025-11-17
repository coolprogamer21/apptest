import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, Clock, MapPin, Users, Edit } from "lucide-react";
import { format, parse } from "date-fns";
import { getEventEditRoute } from "@/lib/routes";
import { useEvents } from "@/hooks/useEvents";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useEffect, useState } from "react";
import type { Event } from "@/hooks/useEvents";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEventById, loading } = useEvents();
  const { isPastor } = useRole();
  const [event, setEvent] = useState<Event | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      if (id) {
        const result = await getEventById(id);
        if (result && 'data' in result && result.data) {
          setEvent(result.data);
        }
      }
    };
    fetchEvent();
  }, [id, getEventById]);

  if (loading || !event) {
    return (
      <Layout showBottomNav={false}>
        <div className="min-h-screen flex items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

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
                {isPastor && (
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
                    {format(new Date(event.date), "EEEE, MMMM d, yyyy")}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <div className="font-medium">Time</div>
                  <div className="text-muted-foreground">
                    {format(parse(event.time, "HH:mm:ss", new Date()), "h:mm a")}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <div className="font-medium">Location</div>
                  <div className="text-muted-foreground">{event.location}</div>
                </div>
              </div>

              {event.attendee_count && (
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <div className="font-medium">Expected Attendance</div>
                    <div className="text-muted-foreground">
                      {event.attendee_count} people
                    </div>
                  </div>
                </div>
              )}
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
