import { Users, CalendarDays, Megaphone } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";
import { Button } from "@/components/ui/button";
import { NavigationDock } from "@/components/NavigationDock";
import { SPRING } from "@/lib/motion";

const ITEMS = [
  { value: "users", label: "Users", icon: Users },
  { value: "events", label: "Events", icon: CalendarDays },
  { value: "posts", label: "Posts", icon: Megaphone },
] as const;

interface AdminBottomNavProps {
  value: string;
  onChange: (value: string) => void;
}

export const AdminBottomNav = ({ value, onChange }: AdminBottomNavProps) => {
  const shouldReduceMotion = useReducedMotion();
  const { impactFeedback } = useHaptics();

  return (
    <NavigationDock aria-label="Pastor navigation">
      {ITEMS.map((item) => {
        const isActive = value === item.value;
        return (
          <Button
            key={item.value}
            type="button"
            variant="ghost"
            aria-pressed={isActive}
            aria-label={item.label}
            onClick={() => {
              impactFeedback("light");
              onChange(item.value);
            }}
            className={cn(
              "relative flex flex-col items-center justify-center flex-1 min-w-0 h-full rounded-3xl p-0 tap-highlight-none transition-transform duration-150 ease-out active:scale-[0.92] motion-reduce:active:scale-100 motion-reduce:transition-none [&_svg]:size-[22px]",
              isActive ? "text-primary" : "text-foreground/80"
            )}
          >
            <div className="relative flex flex-col items-center justify-center gap-1">
              <item.icon
                className={cn(
                  "h-[22px] w-[22px] transition-transform duration-150 ease-out motion-reduce:transition-none",
                  isActive && "scale-105"
                )}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span className="text-[10px] font-medium leading-none tracking-tight whitespace-nowrap">
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="admin-tab-indicator"
                  transition={shouldReduceMotion ? { duration: 0 } : SPRING}
                  className="absolute -bottom-[7px] h-[3px] w-[3px] rounded-full bg-primary"
                />
              )}
            </div>
          </Button>
        );
      })}
    </NavigationDock>
  );
};
