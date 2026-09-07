import { Users, CalendarDays, Megaphone } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/useHaptics";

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
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 animate-slide-in-bottom"
      style={{ paddingBottom: "calc(var(--safe-area-bottom) + 0.5rem)" }}
    >
      <div className="px-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-around h-[60px] bg-card/90 backdrop-blur-xl supports-[backdrop-filter]:bg-card/75 border border-border/40 rounded-2xl shadow-lg shadow-black/[0.08] dark:shadow-black/[0.25]">
            {ITEMS.map((item) => {
              const isActive = value === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    impactFeedback("light");
                    onChange(item.value);
                  }}
                  className={cn(
                    "relative flex flex-col items-center justify-center flex-1 h-full transition-all duration-200 active:scale-90",
                    isActive ? "text-primary" : "text-muted-foreground/70"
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
                        isActive ? "text-primary" : "text-muted-foreground/60"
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
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};
