import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useHaptics } from "@/hooks/useHaptics";

export type RSVPStatus = "attending" | "maybe" | "declined";

export interface RSVP {
  id: string;
  event_id: string;
  user_id: string;
  status: RSVPStatus;
  created_at: string;
  updated_at: string;
}

export const useRSVP = (eventId?: string) => {
  const { user } = useAuth();
  const { impactFeedback } = useHaptics();
  const [userRSVP, setUserRSVP] = useState<RSVP | null>(null);
  const [rsvpCounts, setRsvpCounts] = useState<{ attending: number; maybe: number; declined: number }>({
    attending: 0,
    maybe: 0,
    declined: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchRSVP = useCallback(async () => {
    if (!eventId) return;
    
    try {
      // Fetch user's RSVP
      if (user) {
        const { data: userRsvpData, error: userError } = await supabase
          .from("event_rsvps")
          .select("*")
          .eq("event_id", eventId)
          .eq("user_id", user.id)
          .maybeSingle();

        if (userError) throw userError;
        setUserRSVP(userRsvpData as RSVP | null);
      }

      // Fetch RSVP counts using security definer function (doesn't expose individual RSVPs)
      const { data: countsData, error: countError } = await supabase
        .rpc("get_event_rsvp_counts", { event_uuid: eventId });

      if (countError) throw countError;

      if (countsData && typeof countsData === 'object' && !Array.isArray(countsData)) {
        const counts = countsData as { attending?: number; maybe?: number; declined?: number };
        setRsvpCounts({
          attending: Number(counts.attending) || 0,
          maybe: Number(counts.maybe) || 0,
          declined: Number(counts.declined) || 0,
        });
      }
    } catch (error) {
      console.error("Error fetching RSVP:", error);
    } finally {
      setLoading(false);
    }
  }, [eventId, user]);

  useEffect(() => {
    fetchRSVP();
  }, [fetchRSVP]);

  const submitRSVP = async (status: RSVPStatus) => {
    if (!user || !eventId) {
      toast.error("Please log in to RSVP");
      return { error: new Error("Not authenticated") };
    }

    impactFeedback("medium");

    try {
      if (userRSVP) {
        // Update existing RSVP
        const { error } = await supabase
          .from("event_rsvps")
          .update({ status, updated_at: new Date().toISOString() })
          .eq("id", userRSVP.id);

        if (error) throw error;
      } else {
        // Create new RSVP
        const { error } = await supabase.from("event_rsvps").insert({
          event_id: eventId,
          user_id: user.id,
          status,
        });

        if (error) throw error;
      }

      toast.success(`RSVP updated to ${status}`);
      await fetchRSVP();
      return { error: null };
    } catch (error: any) {
      console.error("Error submitting RSVP:", error);
      toast.error(error.message || "Failed to update RSVP");
      return { error };
    }
  };

  const cancelRSVP = async () => {
    if (!user || !userRSVP) return { error: new Error("No RSVP to cancel") };

    impactFeedback("light");

    try {
      const { error } = await supabase
        .from("event_rsvps")
        .delete()
        .eq("id", userRSVP.id);

      if (error) throw error;

      toast.success("RSVP cancelled");
      setUserRSVP(null);
      await fetchRSVP();
      return { error: null };
    } catch (error: any) {
      console.error("Error cancelling RSVP:", error);
      toast.error(error.message || "Failed to cancel RSVP");
      return { error };
    }
  };

  return {
    userRSVP,
    rsvpCounts,
    loading,
    submitRSVP,
    cancelRSVP,
    refetch: fetchRSVP,
    totalAttending: rsvpCounts.attending + rsvpCounts.maybe,
  };
};
