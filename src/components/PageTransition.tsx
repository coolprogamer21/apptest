import { ReactNode, useState, useEffect, useRef } from "react";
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
  const [displayChildren, setDisplayChildren] = useState(children);
  const [transitioning, setTransitioning] = useState(false);
  const prevKey = useRef(location.key);

  useEffect(() => {
    if (location.key !== prevKey.current) {
      prevKey.current = location.key;
      setTransitioning(true);
      // Brief fade-out, then swap content and fade-in
      const timer = setTimeout(() => {
        setDisplayChildren(children);
        setTransitioning(false);
      }, 120);
      return () => clearTimeout(timer);
    } else {
      setDisplayChildren(children);
    }
  }, [location.key, children]);

  const animClass =
    direction === "left"
      ? "animate-slide-in-right"
      : direction === "right"
        ? "animate-slide-in-left"
        : "animate-fade-in";

  return (
    <div
      className={cn(
        "will-change-[transform,opacity] transition-opacity duration-150 ease-out",
        transitioning ? "opacity-0" : cn("opacity-100", animClass),
        className
      )}
    >
      {displayChildren}
    </div>
  );
};
