import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { EASE, SPRING } from "@/lib/motion";

interface SelectionActionBarProps {
  count: number;
  onCancel: () => void;
}

export const SelectionActionBar = ({ count, onCancel }: SelectionActionBarProps) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { y: 80, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={
            shouldReduceMotion
              ? { opacity: 0, transition: { duration: 0 } }
              : { y: 40, opacity: 0, transition: { duration: 0.12, ease: EASE.in } }
          }
          transition={shouldReduceMotion ? { duration: 0 } : SPRING}
          className="fixed left-0 right-0 z-50 px-4"
          style={{ bottom: "calc(var(--safe-area-bottom) + 4.75rem)" }}
        >
          <div className="max-w-md mx-auto flex items-center justify-between gap-3 rounded-2xl border border-border/40 bg-card/90 backdrop-blur-xl px-4 py-2.5 shadow-lg shadow-black/[0.12]">
            <span className="text-sm font-semibold text-foreground">
              {count} selected
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancel}
              className="h-8 gap-1.5 rounded-full text-primary hover:text-primary"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
