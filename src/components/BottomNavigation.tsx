import { Home, Calendar, Bell, User, Radio, Check, Megaphone } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";
import { useNotifications } from "@/hooks/useNotifications";
import { useDragSelect } from "@/hooks/useDragSelect";
import { SelectionActionBar } from "@/components/SelectionActionBar";
import { NavigationDock } from "@/components/NavigationDock";
import { SPRING } from "@/lib/motion";

export const BottomNavigation = () => {
  const shouldReduceMotion = useReducedMotion();
  const itemTransition = shouldReduceMotion ? { duration: 0 } : SPRING;
  const { impactFeedback } = useHaptics();
  const { unreadCount } = useNotifications();

  const {
    containerRef,
    selectionMode,
    selected,
    isSelected,
    exitSelection,
    handlers,
  } = useDragSelect({
    onEnterSelection: () => impactFeedback("medium"),
    onToggle: () => impactFeedback("light"),
  });

  const navItems = [
    { icon: Home, label: "Home", path: ROUTES.HOME },
    { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
    { icon: Megaphone, label: "Posts", path: ROUTES.ANNOUNCEMENTS },
    { icon: Radio, label: "Live", path: ROUTES.LIVE },
    { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS, badge: unreadCount },
    { icon: User, label: "Profile", path: ROUTES.PROFILE },
  ];

  const handleNavClick = (e: React.MouseEvent) => {
    if (selectionMode) {
      e.preventDefault();
      return;
    }
    impactFeedback("light");
  };

  return (
    <>
      <SelectionActionBar count={selected.size} onCancel={exitSelection} />
      <NavigationDock
        ref={containerRef as React.RefObject<HTMLElement>}
        aria-label="Main navigation"
        {...handlers}
      >
        {navItems.map((item) => {
          const itemSelected = isSelected(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              data-select-id={item.path}
              className={cn(
                "relative flex items-center justify-center flex-1 min-w-0 h-full text-foreground/80 select-none touch-none rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring tap-highlight-none transition-transform duration-150 ease-out",
                !selectionMode && "active:scale-[0.92] motion-reduce:active:scale-100 motion-reduce:transition-none"
              )}
              activeClassName="text-primary"
              onClick={handleNavClick}
              onContextMenu={(e) => e.preventDefault()}
              aria-label={item.label}
            >
              {({ isActive }) => (
                <motion.div
                  className="relative flex flex-col items-center justify-center gap-1"
                  animate={{ scale: itemSelected && !shouldReduceMotion ? 0.96 : 1 }}
                  transition={itemTransition}
                >
                  <div className="relative inline-flex">
                    <item.icon
                      className={cn(
                        "h-[22px] w-[22px] transition-transform duration-150 ease-out motion-reduce:transition-none",
                        isActive && "scale-105"
                      )}
                      strokeWidth={isActive ? 2.5 : 1.8}
                    />
                    {/* Notification badge */}
                    {"badge" in item && typeof item.badge === "number" && item.badge > 0 && !itemSelected && (
                      <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] flex items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground leading-none px-0.5">
                        {item.badge > 9 ? "9+" : item.badge}
                      </span>
                    )}
                    {/* Selection checkmark */}
                    <AnimatePresence>
                      {itemSelected && (
                        <motion.span
                          initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                          transition={itemTransition}
                          className="absolute -top-1.5 -right-2.5 h-[15px] w-[15px] flex items-center justify-center rounded-full bg-primary text-primary-foreground"
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                  <span className="text-[10px] font-medium leading-none tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="tab-indicator"
                      transition={itemTransition}
                      className="absolute -bottom-[7px] h-[3px] w-[3px] rounded-full bg-primary"
                    />
                  )}
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </NavigationDock>
    </>
  );
};
