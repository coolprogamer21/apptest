import { Home, Calendar, Bell, User, Radio } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";

export const BottomNavigation = () => {
  const { impactFeedback } = useHaptics();
  
  const navItems = [
    { icon: Home, label: "Home", path: ROUTES.HOME },
    { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
    { icon: Radio, label: "Live", path: ROUTES.LIVE },
    { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS },
    { icon: User, label: "Profile", path: ROUTES.PROFILE },
  ];

  const handleNavClick = () => {
    impactFeedback("light");
  };

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 animate-slide-in-bottom"
      style={{ paddingBottom: 'calc(var(--safe-area-bottom) + 0.75rem)' }}
    >
      <div className="px-3 sm:px-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-around h-16 sm:h-[68px] bg-card/95 backdrop-blur-2xl supports-[backdrop-filter]:bg-card/85 border border-border/30 rounded-[20px] shadow-xl shadow-primary/10">
            {navItems.map((item, index) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center flex-1 h-full text-muted-foreground transition-all duration-300 ease-out",
                  "hover:text-primary active:scale-90"
                )}
                activeClassName="text-primary"
                onClick={handleNavClick}
              >
                {({ isActive }) => (
                  <div className="relative flex flex-col items-center">
                    {/* Active indicator dot */}
                    {isActive && (
                      <div className="absolute -top-1 w-1 h-1 bg-primary rounded-full animate-scale-in" />
                    )}
                    <div
                      className={cn(
                        "flex items-center justify-center w-11 h-11 rounded-2xl transition-all duration-300 ease-out",
                        isActive ? "bg-primary/15 scale-105" : "hover:bg-muted/50"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-5 w-5 transition-all duration-300 ease-out",
                          isActive && "scale-110"
                        )}
                        strokeWidth={isActive ? 2.5 : 2}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-semibold transition-all duration-300 ease-out mt-0.5",
                        isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 h-0 overflow-hidden"
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};
