import { Menu, Settings, Shield, Home, User, Users } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { useProfile } from "@/hooks/useProfile";
import { useRole } from "@/hooks/useRole";

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

interface HamburgerMenuProps {
  isAdmin?: boolean;
}

export const HamburgerMenu = ({ isAdmin = false }: HamburgerMenuProps) => {
  const { profile, loading: profileLoading } = useProfile();
  const { role, loading: roleLoading } = useRole();
  
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px]">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        
        {/* User Profile Section */}
        <div className="mt-4 mb-4">
          {profileLoading || roleLoading ? (
            <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-muted/50">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-muted/50">
              <Avatar className="h-10 w-10">
                <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "User"} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {getInitials(profile?.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {profile?.full_name || "User"}
                </p>
                {role && (
                  <Badge variant={role === "pastor" ? "default" : "secondary"} className="text-xs mt-1">
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
        
        <Separator />
        
        <div className="flex flex-col gap-4 mt-6">
          <NavLink
            to={ROUTES.HOME}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
          >
            <Home className="h-5 w-5" />
            <span className="font-medium">Home</span>
          </NavLink>
          
          {isAdmin && (
            <>
              <Separator />
              <NavLink
                to={ROUTES.ADMIN_EVENTS}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
              >
                <Shield className="h-5 w-5" />
                <span className="font-medium">Manage Events</span>
              </NavLink>
              <NavLink
                to={ROUTES.ADMIN_USER_ROLES}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
              >
                <Users className="h-5 w-5" />
                <span className="font-medium">Manage Users</span>
              </NavLink>
            </>
          )}
          
          <Separator />
          
          <NavLink
            to={ROUTES.PROFILE}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
          >
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </NavLink>
        </div>
      </SheetContent>
    </Sheet>
  );
};
