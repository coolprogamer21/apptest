import { memo } from "react";
import { Home, Calendar, Bell, User, Radio } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";
import { useNotifications } from "@/hooks/useNotifications";

const navItems = [
  { icon: Home, label: "Home", path: ROUTES.HOME },
  { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
  { icon: Radio, label: "Live", path: ROUTES.LIVE },
  { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS, badge: true },
  { icon: User, label: "Profile", path: ROUTES.PROFILE },
];

export const BottomNavigation = memo(() => {
  const { impactFeedback } = useHaptics();
  const { unreadCount } = useNotifications();

  const handleNavClick = () => {
    impactFeedback("light");
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 animate-slide-in-bottom"
      style={{ paddingBottom: 'calc(var(--safe-area-bottom) + 0.5rem)' }}
    >
      <div className="px-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-around h-[60px] bg-card/90 backdrop-blur-xl supports-[backdrop-filter]:bg-card/75 border border-border/40 rounded-2xl shadow-lg shadow-black/[0.08] dark:shadow-black/[0.25]">
            {navItems.map((item) => {
              const badgeCount = item.badge ? unreadCount : 0;
              return (
              <NavLink
                key={item.path}
                to={item.path}
                className={cn(
                  "relative flex flex-col items-center justify-center flex-1 h-full text-muted-foreground/70 transition-all duration-200",
                  "active:scale-90"
                )}
                activeClassName="text-primary"
                onClick={handleNavClick}
              >
                {({ isActive }) => (
                  <div className="flex flex-col items-center gap-0.5">
                    <div className="relative inline-flex">
                      <item.icon
                        className={cn(
                          "h-[22px] w-[22px] transition-all duration-200",
                          isActive && "scale-105"
                        )}
                        strokeWidth={isActive ? 2.5 : 1.8}
                      />
                      {/* Notification badge */}
                      {badgeCount > 0 && (
                        <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] flex items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground leading-none px-0.5">
                          {badgeCount > 9 ? "9+" : badgeCount}
                        </span>
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-medium transition-all duration-200 leading-tight",
                        isActive ? "text-primary" : "text-muted-foreground/60"
                      )}
                    >
                      {item.label}
                    </span>
                    {isActive && (
                      <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary" />
                    )}
                  </div>
                )}
              </NavLink>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
});
BottomNavigation.displayName = "BottomNavigation";
