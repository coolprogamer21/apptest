import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useEvents } from "@/hooks/useEvents";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { parseLocalDate } from "@/lib/date";
import { ROUTES, getEventEditRoute } from "@/lib/routes";

export const EventsSection = () => {
  const navigate = useNavigate();
  const { events, loading, deleteEvent } = useEvents();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string, title: string) => {
    try {
      await deleteEvent(id);
      toast.success(`"${title}" deleted`);
    } catch {
      toast.error("Failed to delete event");
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={() => navigate(ROUTES.ADMIN_EVENT_NEW)} className="shrink-0">
          <Plus className="h-4 w-4 mr-1" />
          New
        </Button>
      </div>

      <div className="space-y-2">
        {filteredEvents.map((event) => (
          <Card key={event.id} className="rounded-2xl">
            <CardContent className="p-3 flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">{event.title}</p>
                <p className="text-xs text-muted-foreground">
                  {format(parseLocalDate(event.date), "MMM d, yyyy")}
                  {" · "}
                  {event.location}
                </p>
                <div className="flex gap-1.5 mt-1.5">
                  <Badge variant="secondary" className="text-[10px]">
                    {event.category}
                  </Badge>
                  {event.status !== "active" && (
                    <Badge variant="outline" className="text-[10px]">
                      {event.status}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => navigate(getEventEditRoute(event.id))}
                  aria-label="Edit event"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="icon" variant="ghost" aria-label="Delete event">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete event?</AlertDialogTitle>
                      <AlertDialogDescription>
                        "{event.title}" will be permanently removed.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(event.id, event.title)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        ))}
        {filteredEvents.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No events found</p>
        )}
      </div>
    </div>
  );
};
