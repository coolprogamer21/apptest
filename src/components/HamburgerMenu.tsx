import { Menu, Settings, Shield, Home, Users } from "lucide-react";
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
import { useHaptics } from "@/hooks/useHaptics";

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
  const { impactFeedback } = useHaptics();
  
  const handleNavClick = () => {
    impactFeedback("light");
  };
  
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-9 w-9 sm:h-10 sm:w-10"
          onClick={() => impactFeedback("medium")}
        >
          <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[260px] sm:w-[280px] p-4 sm:p-6 rounded-r-2xl">
        <SheetHeader className="pb-2">
          <SheetTitle className="text-left text-lg">Menu</SheetTitle>
        </SheetHeader>
        
        {/* User Profile Section */}
        <div className="mt-3 mb-4">
          {profileLoading || roleLoading ? (
            <div className="flex items-center gap-3 px-2 py-2.5 rounded-lg bg-muted/50">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-14" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-2 py-2.5 rounded-lg bg-muted/50">
              <Avatar className="h-9 w-9 sm:h-10 sm:w-10">
                <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "User"} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {getInitials(profile?.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {profile?.full_name || "User"}
                </p>
                {role && (
                  <Badge variant={role === "pastor" ? "default" : "secondary"} className="text-[10px] mt-1 h-5">
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
        
        <Separator />
        
        <div className="flex flex-col gap-1 mt-4">
          <NavLink
            to={ROUTES.HOME}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-accent transition-colors active:scale-[0.98]"
            activeClassName="bg-primary/20 text-primary"
            onClick={handleNavClick}
          >
            <Home className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="font-medium text-sm">Home</span>
          </NavLink>
          
          {isAdmin && (
            <>
              <Separator className="my-2" />
              <p className="px-3 text-xs text-muted-foreground font-medium mb-1">Admin</p>
              <NavLink
                to={ROUTES.ADMIN_EVENTS}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-accent transition-colors active:scale-[0.98]"
                activeClassName="bg-primary/20 text-primary"
                onClick={handleNavClick}
              >
                <Shield className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="font-medium text-sm">Manage Events</span>
              </NavLink>
              <NavLink
                to={ROUTES.ADMIN_USER_ROLES}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-accent transition-colors active:scale-[0.98]"
                activeClassName="bg-primary/20 text-primary"
                onClick={handleNavClick}
              >
                <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="font-medium text-sm">Manage Users</span>
              </NavLink>
            </>
          )}
          
          <Separator className="my-2" />
          
          <NavLink
            to={ROUTES.PROFILE}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-accent transition-colors active:scale-[0.98]"
            activeClassName="bg-primary/20 text-primary"
            onClick={handleNavClick}
          >
            <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="text-sm">Settings</span>
          </NavLink>
        </div>
      </SheetContent>
    </Sheet>
  );
};
