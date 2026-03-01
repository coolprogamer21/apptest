import { ReactNode } from "react";
import { HamburgerMenu } from "./HamburgerMenu";
import { BottomNavigation } from "./BottomNavigation";
import { useRole } from "@/hooks/useRole";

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
  return (
    <div className="min-h-screen bg-background">
      {/* Sticky header */}
      <div className="sticky top-0 z-50">
        <div
          className="w-full bg-background/80 backdrop-blur-xl"
          style={{ height: 'var(--safe-area-top)' }}
        />
        <header className="w-full bg-background/80 backdrop-blur-xl border-b border-border/30">
          <div className="max-w-screen-xl mx-auto px-3 sm:px-4 h-12 sm:h-14 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <HamburgerMenu isAdmin={isPastor} />
              {title && (
                <h1 className="text-base sm:text-lg font-bold text-foreground truncate">{title}</h1>
              )}
            </div>
          </div>
        </header>
      </div>

      <main className={showBottomNav ? "pb-24" : "pb-6"}>
        {children}
      </main>

      {showBottomNav && <BottomNavigation />}
    </div>
  );
};
