/**
 * Shared motion tokens.
 *
 * Keep interaction feedback fast (100–150ms), most transitions in the
 * 150–300ms range, and always let exits finish faster than entries.
 */
export const DURATION = {
  press: 0.12,
  fast: 0.12,
  base: 0.18,
  slow: 0.28,
} as const;

type Bezier = [number, number, number, number];

export const EASE: Record<"out" | "in" | "inOut", Bezier> = {
  /** Entering elements: quick start, gentle settle. */
  out: [0.16, 1, 0.3, 1],
  /** Leaving elements: get out of the way. */
  in: [0.7, 0, 0.84, 0],
  /** Moving between two on-screen positions. */
  inOut: [0.65, 0, 0.35, 1],
};

export const SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
};

export const SPRING_SOFT = {
  type: "spring" as const,
  stiffness: 260,
  damping: 26,
};

/**
 * 30–60ms between list items, capped so long lists never make people wait.
 * Returns a value in seconds for Framer Motion's `delay`.
 */
export const staggerDelay = (index: number, step = 0.045, max = 7) =>
  Math.min(index, max) * step;

/**
 * Same stagger, but in milliseconds for CSS animation-delay.
 */
export const staggerDelayMs = (index: number, step = 45, max = 7) =>
  Math.min(index, max) * step;
