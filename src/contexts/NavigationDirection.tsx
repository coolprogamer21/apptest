import { createContext, useContext, useRef, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

const NAV_ORDER = [
  ROUTES.HOME,
  ROUTES.CALENDAR,
  ROUTES.LIVE,
  ROUTES.NOTIFICATIONS,
  ROUTES.PROFILE,
] as string[];

type Direction = "left" | "right" | "none";

const NavigationDirectionContext = createContext<Direction>("none");

export const useNavigationDirection = () => useContext(NavigationDirectionContext);

export const NavigationDirectionProvider = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const prevPath = useRef(location.pathname);
  
  let direction: Direction = "none";
  
  const prevIndex = NAV_ORDER.indexOf(prevPath.current);
  const currIndex = NAV_ORDER.indexOf(location.pathname);
  
  if (prevIndex >= 0 && currIndex >= 0 && prevIndex !== currIndex) {
    direction = currIndex > prevIndex ? "left" : "right";
  }
  
  // Update ref after computing direction
  if (prevPath.current !== location.pathname) {
    prevPath.current = location.pathname;
  }

  return (
    <NavigationDirectionContext.Provider value={direction}>
      {children}
    </NavigationDirectionContext.Provider>
  );
};
