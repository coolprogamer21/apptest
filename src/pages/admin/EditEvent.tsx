import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { EventForm, EventFormValues } from "@/components/admin/EventForm";
import { ROUTES } from "@/lib/routes";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2, ArrowLeft } from "lucide-react";
import { useEvents } from "@/hooks/useEvents";
import { useEffect, useState } from "react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { Event } from "@/hooks/useEvents";
import { format } from "date-fns";
import { parseLocalDate } from "@/lib/date";

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEventById, updateEvent, deleteEvent, loading } = useEvents();
  const [event, setEvent] = useState<Event | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      if (id) {
        const result = await getEventById(id);
        if (result && 'data' in result && result.data) setEvent(result.data);
      }
    };
    fetchEvent();
  }, [id, getEventById]);

  if (loading || !event) {
    return (
      <Layout showBottomNav={false}>
        <div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>
      </Layout>
    );
  }

  const handleSubmit = async (data: EventFormValues) => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      await updateEvent(id, {
        title: data.title,
        description: data.description,
        date: format(data.date, "yyyy-MM-dd"),
        time: data.time.length === 5 ? `${data.time}:00` : data.time,
        location: data.location,
        category: data.category as "Worship" | "Study" | "Youth" | "Fellowship" | "Outreach",
        attendee_count: data.attendeeCount ? parseInt(data.attendeeCount, 10) : null,
      });
      toast.success("Event updated!");
      navigate(ROUTES.ADMIN_EVENTS);
    } catch (error) {
      toast.error("Failed to update event");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await deleteEvent(id);
      toast.success("Event deleted!");
      navigate(ROUTES.ADMIN_EVENTS);
    } catch (error) {
      toast.error("Failed to delete event");
      setIsDeleting(false);
    }
  };

  const initialData = {
    title: event.title,
    date: parseLocalDate(event.date),
    time: event.time.substring(0, 5),
    location: event.location,
    category: event.category,
    description: event.description,
    attendeeCount: event.attendee_count?.toString() || "",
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

          <div className="flex items-center justify-between gap-3 animate-fade-in">
            <h1 className="text-xl sm:text-2xl font-bold">Edit Event</h1>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 h-9 rounded-full text-destructive border-destructive/30 hover:bg-destructive/5" disabled={isDeleting}>
                  <Trash2 className="h-3.5 w-3.5" />
                  {isDeleting ? "Deleting..." : "Delete"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl max-w-[90vw] sm:max-w-md">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Event</AlertDialogTitle>
                  <AlertDialogDescription>
                    Delete "{event.title}"? This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          <div className="rounded-2xl border border-border/50 bg-card p-4 sm:p-6 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <EventForm
              initialData={initialData}
              onSubmit={handleSubmit}
              onCancel={() => navigate(ROUTES.ADMIN_EVENTS)}
              submitLabel="Update Event"
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      </PageTransition>
    </Layout>
  );
}
