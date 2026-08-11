import { useCallback, useEffect, useRef, useState } from "react";

interface UseDragSelectOptions {
  /** data attribute used to identify selectable items */
  attribute?: string;
  longPressMs?: number;
  onEnterSelection?: () => void;
  onToggle?: (id: string) => void;
}

export function useDragSelect({
  attribute = "data-select-id",
  longPressMs = 450,
  onEnterSelection,
  onToggle,
}: UseDragSelectOptions = {}) {
  const [selectionMode, setSelectionMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const dragging = useRef(false);
  const touchedInDrag = useRef<Set<string>>(new Set());
  const longPressTimer = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLElement | null>(null);

  const clearTimer = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = undefined;
    }
  };

  const toggle = useCallback(
    (id: string) => {
      onToggle?.(id);
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [onToggle]
  );

  const exitSelection = useCallback(() => {
    clearTimer();
    dragging.current = false;
    touchedInDrag.current.clear();
    setSelectionMode(false);
    setSelected(new Set());
  }, []);

  const idAtPoint = useCallback(
    (x: number, y: number) => {
      const el = document.elementFromPoint(x, y);
      const item = el?.closest(`[${attribute}]`) as HTMLElement | null;
      return item?.getAttribute(attribute) ?? null;
    },
    [attribute]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      const id = idAtPoint(e.clientX, e.clientY);
      if (!id) return;

      if (selectionMode) {
        dragging.current = true;
        touchedInDrag.current = new Set([id]);
        toggle(id);
        return;
      }

      clearTimer();
      longPressTimer.current = setTimeout(() => {
        setSelectionMode(true);
        onEnterSelection?.();
        dragging.current = true;
        touchedInDrag.current = new Set([id]);
        toggle(id);
      }, longPressMs);
    },
    [idAtPoint, longPressMs, onEnterSelection, selectionMode, toggle]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging.current) {
        // moving before long-press fires cancels it
        clearTimer();
        return;
      }
      const id = idAtPoint(e.clientX, e.clientY);
      if (!id || touchedInDrag.current.has(id)) return;
      touchedInDrag.current.add(id);
      toggle(id);
    },
    [idAtPoint, toggle]
  );

  const onPointerUp = useCallback(() => {
    clearTimer();
    dragging.current = false;
    touchedInDrag.current.clear();
  }, []);

  // Tap outside exits selection mode
  useEffect(() => {
    if (!selectionMode) return;
    const handler = (e: PointerEvent) => {
      const container = containerRef.current;
      if (container && !container.contains(e.target as Node)) {
        exitSelection();
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [selectionMode, exitSelection]);

  useEffect(() => clearTimer, []);

  return {
    containerRef,
    selectionMode,
    selected,
    isSelected: (id: string) => selected.has(id),
    exitSelection,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
