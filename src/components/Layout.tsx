import { ReactNode, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HamburgerMenu } from "./HamburgerMenu";
import { BottomNavigation } from "./BottomNavigation";
import { useRole } from "@/hooks/useRole";
import { useSwipeGesture } from "@/hooks/useSwipeGesture";
import { ROUTES } from "@/lib/routes";

const NAV_ORDER = [
  ROUTES.HOME,
  ROUTES.CALENDAR,
  ROUTES.ANNOUNCEMENTS,
  ROUTES.LIVE,
  ROUTES.NOTIFICATIONS,
  ROUTES.PROFILE,
];


interface LayoutProps {
  children: ReactNode;
  title?: string;
  showBottomNav?: boolean;
}

export const Layout = ({
  children,
  title,
  showBottomNav = true
}: LayoutProps) => {
  const { isPastor } = useRole();
  const location = useLocation();
  const navigate = useNavigate();

  const currentIndex = useMemo(
    () => NAV_ORDER.indexOf(location.pathname as typeof NAV_ORDER[number]),
    [location.pathname]
  );

  const lastNavAt = useRef(0);

  const goTo = (index: number) => {
    // Ignore swipes while a modal/sheet has locked the page.
    if (document.body.hasAttribute("data-scroll-locked")) return;
    // Debounce so one flick can't queue multiple navigations.
    const now = Date.now();
    if (now - lastNavAt.current < 400) return;
    lastNavAt.current = now;
    navigate(NAV_ORDER[index]);
  };

  const { handlers } = useSwipeGesture<HTMLDivElement>({
    onSwipeLeft: () => {
      if (currentIndex >= 0 && currentIndex < NAV_ORDER.length - 1) {
        goTo(currentIndex + 1);
      }
    },
    onSwipeRight: () => {
      if (currentIndex > 0) {
        goTo(currentIndex - 1);
      }
    },
    threshold: 45,
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky header */}
      <div className="sticky top-0 z-50">
        <div
          className="w-full bg-background/90 backdrop-blur-xl"
          style={{ height: 'var(--safe-area-top)' }}
        />
        <header className="w-full bg-background/90 backdrop-blur-xl border-b border-border/50">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              {isPastor && <HamburgerMenu isAdmin={isPastor} />}
              {title && (
                  <h1 className="text-base sm:text-lg font-semibold text-foreground truncate">{title}</h1>
              )}
            </div>
          </div>
        </header>
      </div>

      <main
        className={showBottomNav ? "pb-24" : "pb-6"}
        {...handlers}
      >
        {children}
      </main>

      {showBottomNav && <BottomNavigation />}
    </div>
  );
};
