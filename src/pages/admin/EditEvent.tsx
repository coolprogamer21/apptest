import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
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

// Mock event data - will be replaced with real data later
const mockEvent = {
  id: "1",
  title: "Sunday Service",
  date: new Date(2024, 2, 24),
  time: "10:00",
  location: "Main Sanctuary",
  category: "Worship",
  description: "Join us for our weekly worship service featuring inspiring messages, uplifting music, and a time of fellowship with our church community.",
  attendeeCount: "150"
};

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  // TODO: Fetch actual event data based on id
  const event = mockEvent;

  const handleSubmit = (data: EventFormValues) => {
    // TODO: Update event in database
    console.log("Updating event:", { id, ...data });
    toast.success("Event updated successfully!");
    navigate(ROUTES.ADMIN_EVENTS);
  };

  const handleCancel = () => {
    navigate(ROUTES.ADMIN_EVENTS);
  };

  const handleDelete = () => {
    // TODO: Delete event from database
    console.log("Deleting event:", id);
    toast.success("Event deleted successfully!");
    navigate(ROUTES.ADMIN_EVENTS);
  };

  return (
    <Layout showBottomNav={false}>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Edit Event</h1>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="gap-2">
                <Trash2 className="h-4 w-4" />
                Delete Event
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Event</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{event.title}"? This action cannot be undone and all attendees will be notified.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
          </CardHeader>
          <CardContent>
            <EventForm
              initialData={event}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              submitLabel="Update Event"
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
