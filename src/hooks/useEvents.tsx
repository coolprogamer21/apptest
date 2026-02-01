import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: "Worship" | "Study" | "Youth" | "Fellowship" | "Outreach";
  attendee_count: number | null;
  status: "active" | "cancelled" | "completed";
  created_by: string | null;
  created_at: string;
  updated_at: string;
  is_recurring: boolean;
  recurrence_pattern: string | null;
  recurrence_end_date: string | null;
  parent_event_id: string | null;
}

export const useEvents = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const filterStartedEvents = (eventList: Event[]) => {
    const now = new Date();
    return eventList.filter((event) => {
      const eventDateTime = new Date(`${event.date}T${event.time}`);
      return eventDateTime > now;
    });
  };

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("status", "active")
        .order("date", { ascending: true })
        .order("time", { ascending: true });

      if (error) throw error;
      // Filter out events that have already started
      setEvents(filterStartedEvents(data || []));
    } catch (error) {
      console.error("Error fetching events:", error);
      toast.error("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();

    // Set up realtime subscription
    const channel = supabase
      .channel("events-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "events",
        },
        (payload) => {
          console.log("Event change detected:", payload);
          fetchEvents();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const createEvent = async (eventData: Omit<Event, "id" | "created_at" | "updated_at" | "created_by" | "status" | "parent_event_id">) => {
    try {
      const { error } = await supabase.from("events").insert({
        ...eventData,
        created_by: user?.id,
        status: "active",
      });

      if (error) throw error;
      toast.success("Event created successfully!");
      return { error: null };
    } catch (error: any) {
      console.error("Error creating event:", error);
      toast.error(error.message || "Failed to create event");
      return { error };
    }
  };

  const updateEvent = async (id: string, eventData: Partial<Event>) => {
    try {
      const { error } = await supabase
        .from("events")
        .update(eventData)
        .eq("id", id);

      if (error) throw error;
      toast.success("Event updated successfully!");
      return { error: null };
    } catch (error: any) {
      console.error("Error updating event:", error);
      toast.error(error.message || "Failed to update event");
      return { error };
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      // Get event details before deletion for the notification
      const { data: eventData } = await getEventById(id);

      // Send push notification about deletion before removing the event
      if (eventData) {
        try {
          await supabase.functions.invoke('send-push-notification', {
            body: {
              event_id: id,
              title: `Event Deleted: ${eventData.title}`,
              message: 'This event has been removed from the calendar',
              type: 'event_deleted'
            },
            headers: {
              'x-api-key': import.meta.env.VITE_PUSH_NOTIFICATION_API_KEY || ''
            }
          });
        } catch (notifError) {
          console.error("Error sending deletion notification:", notifError);
          // Continue with deletion even if notification fails
        }
      }

      const { error } = await supabase.from("events").delete().eq("id", id);

      if (error) throw error;
      toast.success("Event deleted successfully!");
      return { error: null };
    } catch (error: any) {
      console.error("Error deleting event:", error);
      toast.error(error.message || "Failed to delete event");
      return { error };
    }
  };

  const getEventById = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error: any) {
      console.error("Error fetching event:", error);
      return { data: null, error };
    }
  };

  const getUpcomingEvents = (limit: number = 3) => {
    const today = new Date();
    return events
      .filter((event) => new Date(event.date) >= today)
      .slice(0, limit);
  };

  return {
    events,
    loading,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventById,
    getUpcomingEvents,
    refetch: fetchEvents,
  };
};
