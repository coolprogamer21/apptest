import { Menu, Settings, Shield, Home, Users, Megaphone } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { useProfile } from "@/hooks/useProfile";
import { useRole } from "@/hooks/useRole";
import { useHaptics } from "@/hooks/useHaptics";
import { cn } from "@/lib/utils";

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "U";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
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

  const menuItems = [
    { to: ROUTES.HOME, icon: Home, label: "Home" },
    { to: ROUTES.ANNOUNCEMENTS, icon: Megaphone, label: "Announcements" },
  ];

  const adminItems = [
    { to: ROUTES.ADMIN_EVENTS, icon: Shield, label: "Manage Events" },
    { to: ROUTES.ADMIN_USER_ROLES, icon: Users, label: "Manage Users" },
  ];

  const bottomItems = [
    { to: ROUTES.PROFILE, icon: Settings, label: "Settings" },
  ];

  const renderNavItem = (item: { to: string; icon: any; label: string }) => (
    <NavLink
      key={item.to}
      to={item.to}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted-foreground hover:bg-muted/50 transition-all duration-200 active:scale-[0.98]"
      activeClassName="bg-primary/10 text-primary font-semibold"
      onClick={handleNavClick}
    >
      <item.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
      <span className="text-sm font-medium">{item.label}</span>
    </NavLink>
  );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-xl"
          onClick={() => impactFeedback("medium")}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[270px] p-0 rounded-r-2xl border-r-0 shadow-2xl">
        <div className="flex flex-col h-full">
          {/* Safe area spacer */}
          <div style={{ height: 'var(--safe-area-top)' }} />
          {/* Profile header */}
          <div className="p-5 pb-4">
            <SheetHeader className="mb-4">
              <SheetTitle className="text-left text-base font-bold sr-only">Menu</SheetTitle>
            </SheetHeader>

            {profileLoading || roleLoading ? (
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-14 rounded-full" />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Avatar className="h-11 w-11 ring-2 ring-border/50 ring-offset-2 ring-offset-background">
                  <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || "User"} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-sm font-bold">
                    {getInitials(profile?.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{profile?.full_name || "User"}</p>
                  {role && (
                    <Badge
                      variant={role === "pastor" ? "default" : "secondary"}
                      className="text-[10px] mt-0.5 h-[18px] font-medium rounded-full px-2"
                    >
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-px bg-border/50 mx-5" />

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {menuItems.map(renderNavItem)}

            {isAdmin && (
              <>
                <div className="pt-3 pb-1.5 px-3">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Admin</p>
                </div>
                {adminItems.map(renderNavItem)}
              </>
            )}

            <div className="h-px bg-border/50 my-2" />
            {bottomItems.map(renderNavItem)}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
