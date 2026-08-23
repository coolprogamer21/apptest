/**
 * Parses a `YYYY-MM-DD` date string as a LOCAL calendar date.
 *
 * `new Date("2026-08-23")` is parsed as UTC midnight, which renders as the
 * previous day in any negative-offset timezone (e.g. America/New_York).
 * Always use this helper for date-only strings coming from the database.
 */
export const parseLocalDate = (dateStr: string): Date => {
  if (!dateStr) return new Date(NaN);
  const [datePart] = dateStr.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
};

/** Combines a `YYYY-MM-DD` date and `HH:MM[:SS]` time into a local Date. */
export const parseLocalDateTime = (dateStr: string, timeStr: string): Date => {
  const base = parseLocalDate(dateStr);
  const [hours = 0, minutes = 0, seconds = 0] = (timeStr || "00:00:00")
    .split(":")
    .map(Number);
  base.setHours(hours, minutes, seconds, 0);
  return base;
};

/** Formats a Date as `YYYY-MM-DD` using its LOCAL calendar values. */
export const toDateString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
