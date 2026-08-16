import { useRef, useCallback, RefObject } from "react";
import { useHaptics } from "@/hooks/useHaptics";

interface SwipeGestureOptions {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
  hapticFeedback?: boolean;
}

// A gesture must complete within this window to count as a swipe.
const MAX_DURATION = 700;
// Horizontal intent must clearly dominate vertical movement.
const DIRECTION_RATIO = 1.5;

const isInteractiveTarget = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  return !!target.closest(
    'input, textarea, select, button, a, [role="slider"], [role="dialog"], [data-no-swipe], [data-radix-scroll-area-viewport]'
  );
};

/** Walks up looking for an ancestor that can actually scroll horizontally. */
const isInsideHorizontalScroller = (target: EventTarget | null) => {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body) {
    if (node.scrollWidth > node.clientWidth + 1) {
      const overflowX = getComputedStyle(node).overflowX;
      if (overflowX === "auto" || overflowX === "scroll") return true;
    }
    node = node.parentElement;
  }
  return false;
};

export const useSwipeGesture = <T extends HTMLElement>(
  options: SwipeGestureOptions
): {
  ref: RefObject<T>;
  handlers: {
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: (e: React.TouchEvent) => void;
    onTouchCancel: (e: React.TouchEvent) => void;
  };
} => {
  const {
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    threshold = 50,
    hapticFeedback = true,
  } = options;

  const { impactFeedback } = useHaptics();
  const ref = useRef<T>(null);

  const active = useRef(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const startTime = useRef(0);
  const lastX = useRef<number | null>(null);
  const lastY = useRef<number | null>(null);
  const touchId = useRef<number | null>(null);

  const reset = useCallback(() => {
    active.current = false;
    touchId.current = null;
    lastX.current = null;
    lastY.current = null;
  }, []);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      // Multi-touch (pinch/zoom) is never a swipe.
      if (e.touches.length !== 1) {
        reset();
        return;
      }
      // Don't hijack gestures on controls, modals or horizontal carousels.
      if (isInteractiveTarget(e.target) || isInsideHorizontalScroller(e.target)) {
        reset();
        return;
      }

      const touch = e.touches[0];
      active.current = true;
      touchId.current = touch.identifier;
      startX.current = touch.clientX;
      startY.current = touch.clientY;
      startTime.current = Date.now();
      lastX.current = null;
      lastY.current = null;
    },
    [reset]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!active.current) return;
      // A second finger landed mid-gesture: abort.
      if (e.touches.length !== 1) {
        reset();
        return;
      }
      const touch = Array.from(e.touches).find((t) => t.identifier === touchId.current);
      if (!touch) return;
      lastX.current = touch.clientX;
      lastY.current = touch.clientY;
    },
    [reset]
  );

  const handleTouchEnd = useCallback(() => {
    if (!active.current || lastX.current === null || lastY.current === null) {
      reset();
      return;
    }

    const duration = Date.now() - startTime.current;
    const deltaX = lastX.current - startX.current;
    const deltaY = lastY.current - startY.current;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    reset();

    if (duration > MAX_DURATION) return;

    if (absDeltaX > threshold && absDeltaX > absDeltaY * DIRECTION_RATIO) {
      if (deltaX > 0 && onSwipeRight) {
        if (hapticFeedback) impactFeedback("light");
        onSwipeRight();
      } else if (deltaX < 0 && onSwipeLeft) {
        if (hapticFeedback) impactFeedback("light");
        onSwipeLeft();
      }
      return;
    }

    if (absDeltaY > threshold && absDeltaY > absDeltaX * DIRECTION_RATIO) {
      if (deltaY > 0 && onSwipeDown) {
        if (hapticFeedback) impactFeedback("light");
        onSwipeDown();
      } else if (deltaY < 0 && onSwipeUp) {
        if (hapticFeedback) impactFeedback("light");
        onSwipeUp();
      }
    }
  }, [
    onSwipeLeft,
    onSwipeRight,
    onSwipeUp,
    onSwipeDown,
    threshold,
    hapticFeedback,
    impactFeedback,
    reset,
  ]);

  return {
    ref,
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
      onTouchCancel: reset,
    },
  };
};
