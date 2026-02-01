import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EventForm, EventFormValues } from "@/components/admin/EventForm";
import { ROUTES } from "@/lib/routes";
import { toast } from "sonner";
import { useEvents } from "@/hooks/useEvents";
import { useState } from "react";
import { format } from "date-fns";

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
      toast.success("Event created successfully!");
      navigate(ROUTES.ADMIN_EVENTS);
    } catch (error) {
      toast.error("Failed to create event");
      console.error("Error creating event:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(ROUTES.ADMIN_EVENTS);
  };

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Add New Event</h1>

        <Card className="animate-fade-in">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-lg sm:text-xl">Event Details</CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6">
            <EventForm
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              submitLabel="Create Event"
              isSubmitting={isSubmitting}
            />
          </CardContent>
        </Card>
        </div>
      </PageTransition>
    </Layout>
  );
}
