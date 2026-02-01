import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Users, Check, HelpCircle, X } from "lucide-react";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { RSVPStatus } from "@/hooks/useRSVP";

interface RSVPWithProfile {
  id: string;
  status: RSVPStatus;
  user_id: string;
  created_at: string;
  profile: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

interface RSVPAttendeesProps {
  eventId: string;
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const statusConfig: Record<RSVPStatus, { label: string; icon: typeof Check; colorClass: string }> = {
  attending: { label: "Going", icon: Check, colorClass: "bg-green-500/10 text-green-600 border-green-500/30" },
  maybe: { label: "Maybe", icon: HelpCircle, colorClass: "bg-yellow-500/10 text-yellow-600 border-yellow-500/30" },
  declined: { label: "Can't Go", icon: X, colorClass: "bg-red-500/10 text-red-600 border-red-500/30" },
};

export const RSVPAttendees = ({ eventId }: RSVPAttendeesProps) => {
  const [rsvps, setRsvps] = useState<RSVPWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRSVPs = async () => {
      try {
        // Fetch RSVPs for this event
        const { data: rsvpData, error: rsvpError } = await supabase
          .from("event_rsvps")
          .select("id, status, user_id, created_at")
          .eq("event_id", eventId)
          .order("created_at", { ascending: false });

        if (rsvpError) throw rsvpError;

        if (!rsvpData || rsvpData.length === 0) {
          setRsvps([]);
          setLoading(false);
          return;
        }

        // Fetch profiles for the users who RSVP'd
        const userIds = rsvpData.map((r) => r.user_id);
        const { data: profilesData, error: profilesError } = await supabase
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", userIds);

        if (profilesError) throw profilesError;

        // Combine RSVPs with profiles
        const rsvpsWithProfiles: RSVPWithProfile[] = rsvpData.map((rsvp) => ({
          ...rsvp,
          status: rsvp.status as RSVPStatus,
          profile: profilesData?.find((p) => p.id === rsvp.user_id) || null,
        }));

        setRsvps(rsvpsWithProfiles);
      } catch (error) {
        console.error("Error fetching RSVPs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRSVPs();
  }, [eventId]);

  const attendingCount = rsvps.filter((r) => r.status === "attending").length;
  const maybeCount = rsvps.filter((r) => r.status === "maybe").length;
  const declinedCount = rsvps.filter((r) => r.status === "declined").length;

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Users className="h-5 w-5" />
          RSVP Responses
        </CardTitle>
        <div className="flex gap-3 text-sm text-muted-foreground mt-1">
          <span className="text-green-600">{attendingCount} going</span>
          <span className="text-yellow-600">{maybeCount} maybe</span>
          <span className="text-red-600">{declinedCount} can't go</span>
        </div>
      </CardHeader>
      <CardContent>
        {rsvps.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-4">
            No RSVPs yet for this event.
          </p>
        ) : (
          <div className="space-y-2">
            {rsvps.map((rsvp) => {
              const config = statusConfig[rsvp.status];
              const Icon = config.icon;
              return (
                <div
                  key={rsvp.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={rsvp.profile?.avatar_url || undefined}
                        alt={rsvp.profile?.full_name || "User"}
                      />
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {getInitials(rsvp.profile?.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-sm truncate">
                      {rsvp.profile?.full_name || "Unknown User"}
                    </span>
                  </div>
                  <Badge variant="outline" className={`gap-1 ${config.colorClass}`}>
                    <Icon className="h-3 w-3" />
                    <span className="text-xs">{config.label}</span>
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
