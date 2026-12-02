import { Users, CalendarDays, Megaphone } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";
import { Button } from "@/components/ui/button";
import { NavigationDock } from "@/components/NavigationDock";

const SPRING = { type: "spring" as const, stiffness: 300, damping: 30 };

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
            onClick={(e) => {
              e.currentTarget.blur();
              impactFeedback("light");
              onChange(item.value);
            }}
            className={cn(
              "relative flex flex-col items-center justify-center flex-1 min-w-0 h-full rounded-3xl p-0 transition-transform duration-200 active:scale-90 [&_svg]:size-[22px] hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 [-webkit-tap-highlight-color:transparent]",
              isActive ? "text-primary" : "text-foreground/80"
            )}
          >
            <div className="relative flex flex-col items-center justify-center gap-1">
              <item.icon
                className="h-[22px] w-[22px] transition-colors duration-200"
                strokeWidth={isActive ? 2.5 : 1.8}
              />
              <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="admin-tab-indicator"
                  transition={SPRING}
                  className="absolute -bottom-[7px] h-[3.5px] w-[3.5px] rounded-full bg-primary"
                />
              )}
            </div>
          </Button>
        );
      })}
    </NavigationDock>
  );
};
