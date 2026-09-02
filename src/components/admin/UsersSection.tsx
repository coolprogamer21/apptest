import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Search, Users as UsersIcon, Shield } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/contexts/AuthContext";

interface UserWithRole {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  role: "pastor" | "member";
  role_id: string;
}

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const UsersSection = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [updating, setUpdating] = useState(false);
  const [pendingChange, setPendingChange] = useState<{
    roleId: string;
    userId: string;
    newRole: "pastor" | "member";
    userName: string;
  } | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, email, full_name, avatar_url");
      if (profilesError) throw profilesError;

      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("id, user_id, role");
      if (rolesError) throw rolesError;

      setUsers(
        (profiles || []).map((profile) => {
          const userRole = roles?.find((r) => r.user_id === profile.id);
          return {
            id: profile.id,
            email: profile.email,
            full_name: profile.full_name,
            avatar_url: profile.avatar_url,
            role: (userRole?.role as "pastor" | "member") || "member",
            role_id: userRole?.id || "",
          };
        })
      );
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const confirmRoleChange = async () => {
    if (!pendingChange) return;
    try {
      setUpdating(true);
      if (pendingChange.roleId) {
        const { error } = await supabase
          .from("user_roles")
          .update({ role: pendingChange.newRole })
          .eq("id", pendingChange.roleId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_roles")
          .insert({ user_id: pendingChange.userId, role: pendingChange.newRole });
        if (error) throw error;
      }
      toast.success(`Role updated to ${pendingChange.newRole}`);
      await fetchUsers();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update role";
      toast.error(message);
    } finally {
      setUpdating(false);
      setPendingChange(null);
    }
  };

  const filteredUsers = users.filter((user) =>
    (user.full_name || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pastorCount = users.filter((u) => u.role === "pastor").length;

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Card className="rounded-2xl">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <UsersIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{users.length}</p>
              <p className="text-xs text-muted-foreground">Users</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-full bg-secondary/10">
              <Shield className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pastorCount}</p>
              <p className="text-xs text-muted-foreground">Pastors</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="space-y-2">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="rounded-2xl">
            <CardContent className="p-3 flex flex-wrap items-center gap-2 sm:gap-3">
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={user.avatar_url || undefined} alt={user.full_name || "User"} />
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {getInitials(user.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">{user.full_name || "Unknown User"}</p>
                <Badge
                  variant={user.role === "pastor" ? "default" : "secondary"}
                  className="mt-1 text-[10px]"
                >
                  {user.role}
                </Badge>
              </div>
              <Select
                value={user.role}
                onValueChange={(value: "pastor" | "member") => {
                  if (value === user.role) return;
                  setPendingChange({
                    roleId: user.role_id,
                    userId: user.id,
                    newRole: value,
                    userName: user.full_name || "this user",
                  });
                }}
                disabled={user.id === currentUser?.id}
              >
                <SelectTrigger className="w-full sm:w-[120px] basis-full sm:basis-auto">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pastor">Pastor</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        ))}
        {filteredUsers.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No users found</p>
        )}
      </div>

      <AlertDialog open={!!pendingChange} onOpenChange={(open) => !open && setPendingChange(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change role?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingChange &&
                `${pendingChange.userName} will become a ${pendingChange.newRole}.` +
                  (pendingChange.newRole === "pastor"
                    ? " Pastors can manage events, posts and user roles."
                    : "")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={updating}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRoleChange} disabled={updating}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
