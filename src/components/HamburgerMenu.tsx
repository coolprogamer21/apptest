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
      <SheetContent side="left" className="w-[280px] sm:w-[300px] p-4 sm:p-6 rounded-r-3xl border-r-0 shadow-2xl">
        <SheetHeader className="pb-3">
          <SheetTitle className="text-left text-lg font-bold">Menu</SheetTitle>
        </SheetHeader>
        
        {/* User Profile Section */}
        <div className="mt-4 mb-5 animate-fade-in">
          {profileLoading || roleLoading ? (
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gradient-to-r from-muted/50 to-muted/30">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gradient-to-r from-primary/10 to-secondary/5 border border-primary/10">
              <Avatar className="h-10 w-10 sm:h-11 sm:w-11 ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "User"} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                  {getInitials(profile?.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate text-foreground">
                  {profile?.full_name || "User"}
                </p>
                {role && (
                  <Badge variant={role === "pastor" ? "default" : "secondary"} className="text-[10px] mt-1.5 h-5 font-medium">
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
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-all duration-200 active:scale-[0.98]"
            activeClassName="bg-primary/15 text-primary font-semibold"
            onClick={handleNavClick}
          >
            <Home className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="font-medium text-sm">Home</span>
          </NavLink>
          
          {isAdmin && (
            <>
              <Separator className="my-3" />
              <p className="px-3 text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wide">Admin</p>
              <NavLink
                to={ROUTES.ADMIN_EVENTS}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-all duration-200 active:scale-[0.98]"
                activeClassName="bg-primary/15 text-primary font-semibold"
                onClick={handleNavClick}
              >
                <Shield className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="font-medium text-sm">Manage Events</span>
              </NavLink>
              <NavLink
                to={ROUTES.ADMIN_USER_ROLES}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-all duration-200 active:scale-[0.98]"
                activeClassName="bg-primary/15 text-primary font-semibold"
                onClick={handleNavClick}
              >
                <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="font-medium text-sm">Manage Users</span>
              </NavLink>
            </>
          )}
          
          <Separator className="my-3" />
          
          <NavLink
            to={ROUTES.PROFILE}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-all duration-200 active:scale-[0.98]"
            activeClassName="bg-primary/15 text-primary font-semibold"
            onClick={handleNavClick}
          >
            <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="font-medium text-sm">Settings</span>
          </NavLink>
        </div>
      </SheetContent>
    </Sheet>
  );
};
