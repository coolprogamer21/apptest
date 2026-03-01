import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useNavigationDirection } from "@/contexts/NavigationDirection";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export const PageTransition = ({ children, className }: PageTransitionProps) => {
  const direction = useNavigationDirection();

  const animClass =
    direction === "left"
      ? "animate-slide-in-right"
      : direction === "right"
        ? "animate-slide-in-left"
        : "animate-fade-in-up";

  return (
    <div key={direction} className={cn(animClass, className)}>
      {children}
    </div>
  );
};
