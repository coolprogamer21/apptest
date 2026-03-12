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

  useEffect(() => {
    const updatePill = () => {
      if (activeIndex >= 0 && navRef.current && itemRefs.current[activeIndex]) {
        const navRect = navRef.current.getBoundingClientRect();
        const itemRect = itemRefs.current[activeIndex]!.getBoundingClientRect();
        setPillStyle({
          left: itemRect.left - navRect.left,
          width: itemRect.width,
        });
      }
    };
    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [activeIndex]);

  const handleNavClick = () => {
    impactFeedback("light");
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-center animate-slide-in-bottom"
      style={{ paddingBottom: "calc(var(--safe-area-bottom) + 12px)" }}
    >
      <div
        ref={navRef}
        className="glass-pill-nav relative flex items-center h-[62px] px-2"
      >
        {/* Sliding active pill */}
        {pillStyle && (
          <div
            className="glass-pill-active absolute top-[7px] bottom-[7px] rounded-full pointer-events-none"
            style={{
              left: pillStyle.left + 2,
              width: pillStyle.width - 4,
              transition:
                "left 280ms cubic-bezier(0.34,1.56,0.64,1), width 280ms cubic-bezier(0.34,1.56,0.64,1)",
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
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              className="relative z-10 flex flex-col items-center justify-center w-[60px] h-full"
              activeClassName=""
              onClick={handleNavClick}
              onPointerDown={() => setPressedIndex(index)}
              onPointerUp={() => setPressedIndex(null)}
              onPointerLeave={() => setPressedIndex(null)}
            >
              {() => (
                <div
                  className="flex flex-col items-center gap-[2px]"
                  style={{
                    transform: isPressed ? "scale(0.85)" : "scale(1)",
                    transition: "transform 200ms cubic-bezier(0.34,1.56,0.64,1)",
                    willChange: "transform",
                  }}
                >
                  <div className="relative inline-flex">
                    <item.icon
                      className={cn(
                        "transition-all duration-200",
                        isActive
                          ? "h-[24px] w-[24px] text-white glass-pill-icon-glow"
                          : "h-[21px] w-[21px] text-white/50"
                      )}
                      strokeWidth={isActive ? 2.4 : 1.7}
                    />
                    {badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] flex items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground leading-none px-0.5 shadow-lg shadow-destructive/40">
                        {badge > 9 ? "9+" : badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-[9px] font-medium leading-tight transition-opacity duration-200",
                      isActive ? "text-white opacity-90" : "text-white/40"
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
    </nav>
  );
};
