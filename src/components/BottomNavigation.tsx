import { Home, Calendar, Bell, User, Radio } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";
import { useNotifications } from "@/hooks/useNotifications";
import { useState, useRef, useEffect, useCallback } from "react";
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
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const pillRef = useRef<HTMLDivElement>(null);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const [pillReady, setPillReady] = useState(false);

  const activeIndex = navItems.findIndex((item) => item.path === location.pathname);

  const updatePillPosition = useCallback(() => {
    const idx = activeIndex >= 0 ? activeIndex : 0;
    const nav = navRef.current;
    const item = itemRefs.current[idx];
    const pill = pillRef.current;
    if (!nav || !item || !pill) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const x = itemRect.left - navRect.left + 2;
    const w = itemRect.width - 4;

    pill.style.transform = `translateX(${x}px)`;
    pill.style.width = `${w}px`;

    if (!pillReady) {
      // First render: no transition, just snap
      pill.style.transition = "none";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          pill.style.transition =
            "transform 280ms cubic-bezier(0.34,1.56,0.64,1), width 280ms cubic-bezier(0.34,1.56,0.64,1)";
          setPillReady(true);
        });
      });
    }
  }, [activeIndex, pillReady]);

  useEffect(() => {
    updatePillPosition();
    window.addEventListener("resize", updatePillPosition);
    return () => window.removeEventListener("resize", updatePillPosition);
  }, [updatePillPosition]);

  const handleNavClick = () => {
    impactFeedback("light");
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex justify-center animate-slide-in-bottom"
      style={{ paddingBottom: "calc(var(--safe-area-bottom) + 12px)" }}
    >
      <div ref={navRef} className="glass-pill-nav relative flex items-center h-[62px] px-2">
        {/* Single sliding active pill */}
        <div
          ref={pillRef}
          className="glass-pill-active absolute top-[7px] bottom-[7px] rounded-full pointer-events-none"
          style={{ willChange: "transform, width" }}
        />

        {navItems.map((item, index) => {
          const isActive = activeIndex === index;
          const isPressed = pressedIndex === index;
          const badge = item.hasBadge ? unreadCount : 0;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              ref={(el: HTMLAnchorElement | null) => {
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
                    transition: isPressed
                      ? "transform 120ms ease-in"
                      : "transform 400ms cubic-bezier(0.34,1.56,0.64,1)",
                    willChange: "transform",
                  }}
                >
                  <div className="relative inline-flex">
                    <item.icon
                      className={cn(
                        "transition-all duration-200",
                        isActive
                          ? "h-[24px] w-[24px] glass-pill-icon-active"
                          : "h-[21px] w-[21px] glass-pill-icon-inactive"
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
                      isActive ? "glass-pill-label-active" : "glass-pill-label-inactive"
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
