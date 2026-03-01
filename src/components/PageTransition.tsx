import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useNavigationDirection } from "@/contexts/NavigationDirection";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export const PageTransition = ({ children, className }: PageTransitionProps) => {
  const direction = useNavigationDirection();
  const location = useLocation();

  const animClass =
    direction === "left"
      ? "animate-slide-in-right"
      : direction === "right"
        ? "animate-slide-in-left"
        : "animate-fade-in";

  return (
    <div key={location.key} className={cn(animClass, "will-change-transform", className)}>
      {children}
    </div>
  );
};
