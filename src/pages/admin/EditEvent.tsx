import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PageTransition } from "@/components/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Trash2 } from "lucide-react";
import { useEvents } from "@/hooks/useEvents";
import { useEffect, useState } from "react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { Event } from "@/hooks/useEvents";
import { format } from "date-fns";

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
      toast.success("Event updated successfully!");
      navigate(ROUTES.ADMIN_EVENTS);
    } catch (error) {
      toast.error("Failed to update event");
      console.error("Error updating event:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(ROUTES.ADMIN_EVENTS);
  };

  const handleDelete = async () => {
    if (!id) return;
    
    setIsDeleting(true);
    try {
      await deleteEvent(id);
      toast.success("Event deleted successfully!");
      navigate(ROUTES.ADMIN_EVENTS);
    } catch (error) {
      toast.error("Failed to delete event");
      console.error("Error deleting event:", error);
      setIsDeleting(false);
    }
  };

  // Convert event data to form format
  const initialData = {
    title: event.title,
    date: new Date(event.date),
    time: event.time.substring(0, 5), // Convert "HH:MM:SS" to "HH:MM"
    location: event.location,
    category: event.category,
    description: event.description,
    attendeeCount: event.attendee_count?.toString() || "",
  };

  return (
    <Layout showBottomNav={false}>
      <PageTransition>
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold">Edit Event</h1>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="gap-2 w-full sm:w-auto h-10" disabled={isDeleting}>
                <Trash2 className="h-4 w-4" />
                {isDeleting ? "Deleting..." : "Delete Event"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Event</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{event.title}"? This action cannot be undone and all attendees will be notified.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col sm:flex-row gap-2 pt-2">
                <AlertDialogCancel className="w-full sm:w-auto h-11">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="w-full sm:w-auto h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <Card className="animate-fade-in">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-lg sm:text-xl">Event Details</CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6">
            <EventForm
              initialData={initialData}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              submitLabel="Update Event"
              isSubmitting={isSubmitting}
            />
          </CardContent>
        </Card>
        </div>
      </PageTransition>
    </Layout>
  );
}
