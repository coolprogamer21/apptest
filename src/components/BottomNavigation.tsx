import { Home, Calendar, Bell, User } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";

export const BottomNavigation = () => {
  const navItems = [
    { icon: Home, label: "Home", path: ROUTES.HOME },
    { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
    { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS },
    { icon: User, label: "Profile", path: ROUTES.PROFILE },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 border-t border-border z-50 safe-area-inset-bottom">
      <div className="max-w-screen-xl mx-auto">
        <div className="flex items-center justify-around h-16 pb-safe">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex flex-col items-center justify-center flex-1 h-full text-muted-foreground hover:text-primary transition-colors active:scale-95"
              activeClassName="text-primary"
            >
              <item.icon className="h-5 w-5 sm:h-6 sm:w-6 mb-0.5 sm:mb-1" />
              <span className="text-[10px] sm:text-xs font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};
