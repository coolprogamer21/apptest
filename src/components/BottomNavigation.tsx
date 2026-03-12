import { Home, Calendar, Bell, User, Radio } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";
import { useNotifications } from "@/hooks/useNotifications";
import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";

const navItems = [
  { icon: Home, label: "Home", path: ROUTES.HOME },
  { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
  { icon: Radio, label: "Live", path: ROUTES.LIVE },
  { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS, hasBadge: true },
  { icon: User, label: "Profile", path: ROUTES.PROFILE },
];

export const BottomNavigation = () => {
  const { impactFeedback } = useHaptics();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number } | null>(null);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);

  const activeIndex = navItems.findIndex((item) => item.path === location.pathname);

  // Calculate pill position
  useEffect(() => {
    if (activeIndex >= 0 && navRef.current && itemRefs.current[activeIndex]) {
      const navRect = navRef.current.getBoundingClientRect();
      const itemRect = itemRefs.current[activeIndex]!.getBoundingClientRect();
      setPillStyle({
        left: itemRect.left - navRect.left,
        width: itemRect.width,
      });
    }
  }, [activeIndex]);

  const handleNavClick = () => {
    impactFeedback("light");
  };

  const handlePointerDown = (index: number) => {
    setPressedIndex(index);
  };

  const handlePointerUp = () => {
    setPressedIndex(null);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 animate-slide-in-bottom"
      style={{ paddingBottom: "calc(var(--safe-area-bottom) + 0.5rem)" }}
    >
      <div className="px-3">
        <div className="max-w-md mx-auto">
          <div
            ref={navRef}
            className="liquid-glass-nav relative flex items-center justify-around h-[64px] rounded-2xl"
          >
            {/* Sliding pill highlight */}
            {pillStyle && (
              <div
                className="liquid-glass-pill absolute top-[6px] bottom-[6px] rounded-xl pointer-events-none"
                style={{
                  left: pillStyle.left + 4,
                  width: pillStyle.width - 8,
                  transition: "left 320ms cubic-bezier(0.32, 0.72, 0, 1), width 320ms cubic-bezier(0.32, 0.72, 0, 1)",
                }}
              />
            )}

            {navItems.map((item, index) => {
              const isActive = activeIndex === index;
              const isPressed = pressedIndex === index;
              const badge = item.hasBadge ? unreadCount : 0;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  ref={(el) => { itemRefs.current[index] = el; }}
                  className={cn(
                    "relative z-10 flex flex-col items-center justify-center flex-1 h-full",
                    "transition-opacity duration-200",
                    isActive ? "opacity-100" : "opacity-50 hover:opacity-70"
                  )}
                  activeClassName=""
                  onClick={handleNavClick}
                  onPointerDown={() => handlePointerDown(index)}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                >
                  {() => (
                    <div
                      className="flex flex-col items-center gap-0.5"
                      style={{
                        transform: isPressed
                          ? "scale(0.88)"
                          : "scale(1)",
                        transition: "transform 280ms cubic-bezier(0.32, 0.72, 0, 1)",
                        willChange: "transform",
                      }}
                    >
                      <div className="relative inline-flex">
                        <item.icon
                          className={cn(
                            "h-[22px] w-[22px] transition-all duration-200",
                            isActive
                              ? "text-primary drop-shadow-[0_0_6px_hsl(var(--primary)/0.4)]"
                              : "text-foreground"
                          )}
                          strokeWidth={isActive ? 2.5 : 1.8}
                        />
                        {badge > 0 && (
                          <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] flex items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground leading-none px-1 shadow-lg shadow-destructive/30">
                            {badge > 9 ? "9+" : badge}
                          </span>
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-semibold leading-tight transition-colors duration-200",
                          isActive ? "text-primary" : "text-foreground"
                        )}
                      >
                        {item.label}
                      </span>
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
};
