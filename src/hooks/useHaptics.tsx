import { useCallback } from "react";

type HapticStyle = "light" | "medium" | "heavy" | "selection";

export const useHaptics = () => {
  const trigger = useCallback((style: HapticStyle = "light") => {
    // Try Vibration API (works on most mobile browsers)
    if ("vibrate" in navigator) {
      const duration = {
        light: 10,
        medium: 20,
        heavy: 30,
        selection: 5,
      }[style];
      
      navigator.vibrate(duration);
    }
  }, []);

  const selectionFeedback = useCallback(() => {
    trigger("selection");
  }, [trigger]);

  const impactFeedback = useCallback((style: HapticStyle = "light") => {
    trigger(style);
  }, [trigger]);

  return {
    trigger,
    selectionFeedback,
    impactFeedback,
  };
};
