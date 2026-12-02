import { forwardRef, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

// Figma "dock" visual values (background, border, shadow, blur) tuned to avoid tap/edge flare.
const DOCK_STYLE: CSSProperties = {
  display: "flex",
  width: "min(100% - 1.5rem, 26rem)",
  height: "68px",
  padding: "10px 16px",
  justifyContent: "center",
  alignItems: "center",
  gap: "6px",
  borderRadius: "24px",
  border: "0.5px solid rgba(255, 255, 255, 0.08)",
  background: "rgba(255, 255, 255, 0.03)",
  boxShadow: "0 -2px 4px 0 rgba(0, 0, 0, 0.20) inset, 0 1px 2px 0 rgba(255, 255, 255, 0.16) inset",
  backdropFilter: "blur(8px)",
  WebkitBackdropFilter: "blur(8px)",
};

// Portaled outside animated route layers so backdrop blur samples the page.
export const NavigationDock = forwardRef<HTMLElement, ComponentPropsWithoutRef<"nav">>(
  ({ children, className, ...props }, ref) =>
    createPortal(
      <nav
        ref={ref}
        className={cn(
          "navigation-glass-position fixed bottom-0 left-0 right-0 z-50 flex justify-center [-webkit-tap-highlight-color:transparent]",
          className
        )}
        {...props}
      >
        <div layer-name="dock" style={DOCK_STYLE}>
          {children}
        </div>
      </nav>,
      document.body
    )
);

NavigationDock.displayName = "NavigationDock";
