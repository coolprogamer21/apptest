import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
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
  category: "Worship" | "Study" | "Youth" | "Fellowship" | "Outreach" | "Morning Service";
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

const fetchAllActiveEvents = async (): Promise<Event[]> => {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("status", "active")
    .order("date", { ascending: true })
    .order("time", { ascending: true });

  if (error) throw error;
  return data || [];
};

export const useEvents = ({ includeStarted = false }: { includeStarted?: boolean } = {}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: allEvents = [], isLoading: loading } = useQuery({
    queryKey: ["events"],
    queryFn: fetchAllActiveEvents,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  // Filter out started events unless includeStarted is true
  const events = includeStarted
    ? allEvents
    : allEvents.filter((event) => {
        const eventDateTime = new Date(`${event.date}T${event.time}`);
        return eventDateTime >= new Date();
      });

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`events-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "events" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["events"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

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
      const { data: eventData } = await getEventById(id);

      if (eventData) {
        try {
          await supabase.functions.invoke('send-push-notification', {
            body: {
              event_id: id,
              title: `Event Cancelled: ${eventData.title}`,
              message: 'This event has been removed from the calendar',
              type: 'event_cancelled'
            }
          });
        } catch (notifError) {
          console.error("Error sending deletion notification:", notifError);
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
    const now = new Date();
    return events
      .filter((event) => new Date(`${event.date}T${event.time}`) >= now)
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
    refetch: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
  };
};
