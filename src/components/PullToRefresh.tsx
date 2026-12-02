import { ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { cn } from "@/lib/utils";

interface PullToRefreshProps {
  onRefresh: () => Promise<void> | void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}

export function PullToRefresh({
  onRefresh,
  children,
  className,
  disabled = false,
}: PullToRefreshProps) {
  const { isRefreshing, pullDistance, handlers } = usePullToRefresh({
    onRefresh,
    disabled,
  });

  const progress = Math.min(pullDistance / 80, 1);
  const shouldShowIndicator = pullDistance > 10;
  // While the finger is down, follow it 1:1. Transitions only on release.
  const isDragging = pullDistance > 0 && !isRefreshing;

  return (
    <div
      className={cn("relative overflow-auto", className)}
      {...handlers}
    >
      {/* Pull indicator */}
      <div
        className={cn(
          "absolute left-1/2 -translate-x-1/2 z-50 flex items-center justify-center transition-opacity duration-150",
          shouldShowIndicator ? "opacity-100" : "opacity-0"
        )}
        style={{
          top: Math.max(pullDistance - 40, 8),
        }}
      >
        <div
          className={cn(
            "bg-card border border-border rounded-full p-2 shadow-lg",
            isRefreshing && "animate-pulse"
          )}
        >
          <RefreshCw
            className={cn(
              "h-5 w-5 text-primary",
              !isDragging && !isRefreshing && "transition-transform duration-200",
              isRefreshing && "animate-spin"
            )}
            style={{
              transform: isRefreshing
                ? undefined
                : `rotate(${progress * 360}deg)`,
            }}
          />
        </div>
      </div>

      {/* Content with pull transform */}
      <div
        className={cn("ease-out", !isDragging && "transition-transform duration-200")}
        style={{
          transform: `translateY(${pullDistance}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
