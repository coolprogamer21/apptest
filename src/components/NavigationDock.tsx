import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

// Keep glass outside animated route layers: their opacity creates a backdrop
// root that prevents the dock from sampling the page underneath it.
export const NavigationDock = forwardRef<HTMLElement, ComponentPropsWithoutRef<"nav">>(
  ({ children, className, ...props }, ref) =>
    createPortal(
      <nav
        ref={ref}
        className={cn("navigation-glass-position fixed bottom-0 left-0 right-0 z-50", className)}
        {...props}
      >
        <div className="px-4">
          <div className="navigation-glass mx-auto flex h-[60px] max-w-md items-center justify-around px-5">
            {children}
          </div>
        </div>
      </nav>,
      document.body
    )
);

NavigationDock.displayName = "NavigationDock";