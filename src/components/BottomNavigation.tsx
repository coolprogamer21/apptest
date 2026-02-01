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
      style={{ paddingBottom: 'calc(var(--safe-area-bottom) + 1rem)' }}
    >
      <div className="px-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-around h-14 sm:h-16 bg-card/90 backdrop-blur-xl supports-[backdrop-filter]:bg-card/80 border border-border/50 rounded-full shadow-lg shadow-primary/5">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center justify-center flex-1 h-full text-muted-foreground transition-all duration-200",
                  "hover:text-primary active:scale-90"
                )}
                activeClassName="text-primary"
                onClick={handleNavClick}
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200",
                        isActive && "bg-primary/10"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-5 w-5 transition-all duration-200",
                          isActive && "scale-110"
                        )}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-medium transition-all duration-200 -mt-1",
                        isActive ? "opacity-100" : "opacity-0 h-0"
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};
