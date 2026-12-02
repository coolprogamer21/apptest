import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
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
import { parseLocalDate } from "@/lib/date";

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

  const infoItems = [
    {
      icon: Calendar,
      label: "Date",
      value: format(parseLocalDate(event.date), "EEE, MMM d, yyyy"),
    },
    {
      icon: Clock,
      label: "Time",
      value: format(parse(event.time, "HH:mm:ss", new Date()), "h:mm a"),
    },
    {
      icon: MapPin,
      label: "Location",
      value: event.location,
    },
    ...(event.attendee_count
      ? [{
          icon: Users,
          label: "Expected",
          value: `${event.attendee_count} people`,
        }]
      : []),
  ];

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
          {/* Back button */}
          <Button
            variant="ghost"
            onClick={() => {
              impactFeedback("light");
              navigate(-1);
            }}
            className="gap-2 -ml-2 h-9 rounded-full text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          {/* Main card */}
          <div className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm animate-fade-in">
            {/* Header gradient */}
            <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0 space-y-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-tight">{event.title}</h1>
                  <Badge variant="secondary" className="rounded-full text-xs font-medium px-3">
                    {event.category}
                  </Badge>
                </div>
                {isPastor && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      impactFeedback("light");
                      navigate(getEventEditRoute(event.id));
                    }}
                    className="gap-1.5 h-9 rounded-full shrink-0"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                )}
              </div>
            </div>

            {/* Info grid */}
            <div className="p-4 sm:p-6 space-y-5">
              <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
                {infoItems.map((item, i) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 animate-fade-in-up"
                    style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}
                  >
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">{item.label}</p>
                      <p className="text-sm font-medium text-foreground truncate">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Description */}
              <div className="pt-2 border-t border-border/50">
                <h3 className="font-semibold text-sm text-muted-foreground mb-2 uppercase tracking-wider">About</h3>
                <p className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                  {event.description}
                </p>
              </div>

              {/* RSVP */}
              <div className="pt-2 border-t border-border/50">
                <RSVPButtons eventId={event.id} />
              </div>
            </div>
          </div>

          {/* Admin RSVP */}
          {isPastor && (
            <div className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              <RSVPAttendees eventId={event.id} />
            </div>
          )}
        </div>
      </PageTransition>
    </Layout>
  );
}
