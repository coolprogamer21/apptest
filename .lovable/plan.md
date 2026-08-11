# iOS 26-style motion: spring page transitions + drag-to-select bottom bar

## 1. Page / tab switch animation

Replace the current fade-based `PageTransition` with a Framer Motion version:

- `AnimatePresence mode="wait"` keyed on the route path.
- Outgoing: `opacity 0`, `scale 0.96`. Incoming: `scale 0.96 -> 1`, `opacity 0 -> 1`.
- Transition: `{ type: "spring", stiffness: 300, damping: 30 }` — bouncy but fast.
- Respect reduced-motion (fall back to a plain fade).

Because each page renders its own `PageTransition`, the exit animation needs the presence wrapper to live above the routes. The `AnimatePresence` goes in `App.tsx` around `<Routes location={location} key={location.pathname}>`, and `PageTransition` becomes a `motion.div` with the variants above. Pages keep using `<PageTransition>` unchanged, so no page files need edits.

Active tab indicator in `BottomNavigation`: replace the per-item dot with a single `motion.div` carrying a shared `layoutId="tab-indicator"`, rendered only inside the active tab, so it slides/morphs between tabs with the same spring.

## 2. Drag-to-select on the bottom bar

Applies to the five bottom-bar buttons (Home, Calendar, Live, Alerts, Profile).

- Long-press (~450ms) on any tab enters selection mode and selects that tab; normal taps still navigate when not in selection mode.
- While the pointer stays down and moves, `onPointerMove` + `document.elementFromPoint` finds the tab under the pointer via a `data-tab-id` attribute and toggles it into the selection (each item toggles at most once per drag).
- `onPointerUp` ends the drag but stays in selection mode.
- Selected tabs: spring scale to 0.96 plus a checkmark badge in the top-right corner, animated in with a spring.
- With 1+ selected, a floating bar slides up above the nav with a spring, showing the selection count and a Cancel button (no other actions, per your choice).
- Cancel, or a tap/pointer-down anywhere outside the bottom bar, exits selection mode and clears the selection.
- Entering selection mode fires a haptic via the existing `useHaptics` hook; each toggle fires a light impact.

## Technical notes

- Add `framer-motion` as a dependency.
- New files: `src/components/SelectionActionBar.tsx`, `src/hooks/useDragSelect.tsx` (pointer + long-press + elementFromPoint logic, reusable).
- Edited files: `src/App.tsx` (AnimatePresence around Routes), `src/components/PageTransition.tsx` (motion variants), `src/components/BottomNavigation.tsx` (layoutId indicator, drag-select wiring, checkmarks).
- Spring `{ stiffness: 300, damping: 30 }` used throughout; no linear/ease timings for these interactions.
