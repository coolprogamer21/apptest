import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, Clock, MapPin, Users, Edit } from "lucide-react";
import { format, parse } from "date-fns";
import { getEventEditRoute } from "@/lib/routes";
import { useEvents } from "@/hooks/useEvents";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { RSVPButtons } from "@/components/RSVPButtons";
import { RSVPAttendees } from "@/components/admin/RSVPAttendees";
import { useHaptics } from "@/hooks/useHaptics";
import { useEffect, useState } from "react";
import type { Event } from "@/hooks/useEvents";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEventById, loading } = useEvents();
  const { isPastor } = useRole();
  const { impactFeedback } = useHaptics();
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
      <PageTransition>
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
        <Button
          variant="ghost"
          onClick={() => {
            impactFeedback("light");
            navigate(-1);
          }}
          className="gap-2 -ml-2 h-10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <Card className="animate-fade-in">
          <CardHeader className="pb-3 sm:pb-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
              <div className="flex-1 min-w-0">
                <CardTitle className="text-xl sm:text-3xl leading-tight">{event.title}</CardTitle>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="text-xs sm:text-base px-2 sm:px-3 py-0.5 sm:py-1">
                  {event.category}
                </Badge>
                {isPastor && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      impactFeedback("light");
                      navigate(getEventEditRoute(event.id));
                    }}
                    className="gap-1.5 h-8 sm:h-9"
                  >
                    <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="text-xs sm:text-sm">Edit</span>
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <Calendar className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-sm">Date</div>
                  <div className="text-muted-foreground text-sm">
                    {format(new Date(event.date), "EEE, MMM d, yyyy")}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <Clock className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-sm">Time</div>
                  <div className="text-muted-foreground text-sm">
                    {format(parse(event.time, "HH:mm:ss", new Date()), "h:mm a")}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-sm">Location</div>
                  <div className="text-muted-foreground text-sm break-words">{event.location}</div>
                </div>
              </div>

              {event.attendee_count && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <Users className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-medium text-sm">Expected Attendance</div>
                    <div className="text-muted-foreground text-sm">
                      {event.attendee_count} people
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h3 className="font-semibold text-base sm:text-lg mb-2">About This Event</h3>
              <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                {event.description}
              </p>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <RSVPButtons eventId={event.id} />
            </div>
          </CardContent>
        </Card>

        {/* Admin-only RSVP attendees section */}
        {isPastor && (
          <RSVPAttendees eventId={event.id} />
        )}
        </div>
      </PageTransition>
    </Layout>
  );
}
