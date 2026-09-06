import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type AppRole = "pastor" | "member";

const VIEW_AS_MEMBER_KEY = "view-as-member";
const VIEW_AS_MEMBER_EVENT = "view-as-member-change";

const readViewAsMember = () => {
  try {
    return localStorage.getItem(VIEW_AS_MEMBER_KEY) === "true";
  } catch {
    return false;
  }
};

export const useRole = () => {
  const { user } = useAuth();
  const [viewAsMember, setViewAsMemberState] = useState(readViewAsMember);

  useEffect(() => {
    const sync = () => setViewAsMemberState(readViewAsMember());
    window.addEventListener(VIEW_AS_MEMBER_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(VIEW_AS_MEMBER_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const setViewAsMember = useCallback((value: boolean) => {
    try {
      localStorage.setItem(VIEW_AS_MEMBER_KEY, String(value));
    } catch {
      // ignore storage failures
    }
    window.dispatchEvent(new Event(VIEW_AS_MEMBER_EVENT));
  }, []);

  const { data: role = null, isLoading: loading } = useQuery({
    queryKey: ["user-role", user?.id],
    queryFn: async () => {
      // Resolve the role via the server-side security-definer function
      // instead of reading the user_roles table directly.
      const { data: isPastor, error } = await supabase.rpc("has_role", {
        _user_id: user!.id,
        _role: "pastor",
      });

      if (error) throw error;
      return (isPastor ? "pastor" : "member") as AppRole;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000,
  });

  const isActualPastor = role === "pastor";
  const effectiveRole: AppRole | null =
    isActualPastor && viewAsMember ? "member" : role;

  return {
    role: effectiveRole,
    actualRole: role,
    isPastor: effectiveRole === "pastor",
    isActualPastor,
    isMember: effectiveRole === "member",
    viewAsMember: isActualPastor && viewAsMember,
    setViewAsMember,
    loading: !!user && loading,
  };
};
