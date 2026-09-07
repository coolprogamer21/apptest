import { Home, Calendar, Bell, User, Radio, Check, Megaphone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";
import { useNotifications } from "@/hooks/useNotifications";
import { useDragSelect } from "@/hooks/useDragSelect";
import { SelectionActionBar } from "@/components/SelectionActionBar";

const SPRING = { type: "spring" as const, stiffness: 300, damping: 30 };

export const BottomNavigation = () => {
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
      <nav
        ref={containerRef as React.RefObject<HTMLElement>}
        className="fixed bottom-0 left-0 right-0 z-50 animate-slide-in-bottom"
        style={{ paddingBottom: 'calc(var(--safe-area-bottom) + 0.5rem)' }}
        {...handlers}
      >
        <div className="px-4">
          <div className="max-w-md mx-auto">
            <div className="flex items-center justify-around h-[60px] bg-card/90 backdrop-blur-xl supports-[backdrop-filter]:bg-card/75 border border-border/40 rounded-2xl shadow-lg shadow-black/[0.08] dark:shadow-black/[0.25]">
              {navItems.map((item) => {
                const itemSelected = isSelected(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    data-select-id={item.path}
                    className={cn(
                      "relative flex flex-col items-center justify-center flex-1 h-full text-muted-foreground/70 transition-all duration-200 select-none touch-none",
                      !selectionMode && "active:scale-90"
                    )}
                    activeClassName="text-primary"
                    onClick={handleNavClick}
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    {({ isActive }) => (
                      <motion.div
                        className="relative flex flex-col items-center gap-0.5"
                        animate={{ scale: itemSelected ? 0.96 : 1 }}
                        transition={SPRING}
                      >
                        <div className="relative inline-flex">
                          <item.icon
                            className={cn(
                              "h-[22px] w-[22px] transition-all duration-200",
                              isActive && "scale-105"
                            )}
                            strokeWidth={isActive ? 2.5 : 1.8}
                          />
                          {/* Notification badge */}
                          {'badge' in item && typeof item.badge === 'number' && item.badge > 0 && !itemSelected && (
                            <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] flex items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground leading-none px-0.5">
                              {item.badge > 9 ? "9+" : item.badge}
                            </span>
                          )}
                          {/* Selection checkmark */}
                          <AnimatePresence>
                            {itemSelected && (
                              <motion.span
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={SPRING}
                                className="absolute -top-1.5 -right-2.5 h-[15px] w-[15px] flex items-center justify-center rounded-full bg-primary text-primary-foreground"
                              >
                                <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                              </motion.span>
                            )}
                          </AnimatePresence>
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
                          <motion.div
                            layoutId="tab-indicator"
                            transition={SPRING}
                            className="absolute -bottom-2 w-1 h-1 rounded-full bg-primary"
                          />
                        )}
                      </motion.div>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};
