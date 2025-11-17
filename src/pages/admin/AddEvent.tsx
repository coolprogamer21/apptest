import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EventForm, EventFormValues } from "@/components/admin/EventForm";
import { ROUTES } from "@/lib/routes";
import { toast } from "sonner";

export default function AddEvent() {
  const navigate = useNavigate();

  const handleSubmit = (data: EventFormValues) => {
    // TODO: Save event to database
    console.log("Creating event:", data);
    toast.success("Event created successfully!");
    navigate(ROUTES.ADMIN_EVENTS);
  };

  const handleCancel = () => {
    navigate(ROUTES.ADMIN_EVENTS);
  };

  return (
    <Layout showBottomNav={false}>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <h1 className="text-3xl font-bold">Add New Event</h1>

        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
          </CardHeader>
          <CardContent>
            <EventForm
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              submitLabel="Create Event"
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
