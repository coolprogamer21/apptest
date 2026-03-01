import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { EventForm, EventFormValues } from "@/components/admin/EventForm";
import { ROUTES } from "@/lib/routes";
import { toast } from "sonner";
import { useEvents } from "@/hooks/useEvents";
import { useState } from "react";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AddEvent() {
  const navigate = useNavigate();
  const { createEvent } = useEvents();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: EventFormValues) => {
    setIsSubmitting(true);
    try {
      await createEvent({
        title: data.title,
        description: data.description,
        date: format(data.date, "yyyy-MM-dd"),
        time: data.time.length === 5 ? `${data.time}:00` : data.time,
        location: data.location,
        category: data.category as "Worship" | "Study" | "Youth" | "Fellowship" | "Outreach" | "Morning Service",
        attendee_count: data.attendeeCount ? parseInt(data.attendeeCount, 10) : null,
        is_recurring: data.isRecurring,
        recurrence_pattern: data.isRecurring ? data.recurrencePattern : null,
        recurrence_end_date: data.isRecurring && data.recurrenceEndDate
          ? format(data.recurrenceEndDate, "yyyy-MM-dd")
          : null,
      });
      toast.success("Event created!");
      navigate(ROUTES.ADMIN_EVENTS);
    } catch (error) {
      toast.error("Failed to create event");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4">
          <Button
            variant="ghost"
            onClick={() => navigate(ROUTES.ADMIN_EVENTS)}
            className="gap-2 -ml-2 h-9 rounded-full text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          <h1 className="text-xl sm:text-2xl font-bold animate-fade-in">New Event</h1>

          <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-6 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <EventForm
              onSubmit={handleSubmit}
              onCancel={() => navigate(ROUTES.ADMIN_EVENTS)}
              submitLabel="Create Event"
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
}
