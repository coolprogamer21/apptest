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
                  onClick={() => {
                    impactFeedback("light");
                    onChange(item.value);
                  }}
                  className={cn(
                    "relative flex flex-col items-center justify-center flex-1 min-w-0 h-full rounded-3xl p-0 transition-all duration-200 active:scale-90 [&_svg]:size-[22px]",
                    isActive ? "text-primary" : "text-foreground/80"
                  )}
                >
                  <div className="relative flex flex-col items-center gap-0.5">
                    <item.icon
                      className={cn("h-[22px] w-[22px] transition-all duration-200", isActive && "scale-105")}
                      strokeWidth={isActive ? 2.5 : 1.8}
                    />
                    <span
                      className={cn(
                        "text-[10px] font-medium leading-tight",
                        isActive ? "text-primary" : "text-foreground/80"
                      )}
                    >
                      {item.label}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="admin-tab-indicator"
                        transition={SPRING}
                        className="absolute -bottom-2 w-1 h-1 rounded-full bg-primary"
                      />
                    )}
                  </div>
                </Button>
              );
            })}
    </NavigationDock>
  );
};
