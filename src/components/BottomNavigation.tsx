import { Home, Calendar, Bell, User } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const BottomNavigation = () => {
  const navItems = [
    { icon: Home, label: "Home", path: ROUTES.HOME },
    { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
    { icon: Bell, label: "Notifications", path: ROUTES.NOTIFICATIONS },
    { icon: User, label: "Profile", path: ROUTES.PROFILE },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center flex-1 h-full text-muted-foreground hover:text-primary transition-colors"
              activeClassName="text-primary"
            >
              <item.icon className="h-6 w-6 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};
