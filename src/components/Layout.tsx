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
      {/* Sticky header container */}
      <div className="sticky top-0 z-50">
        {/* Safe area top spacer */}
        <div 
          className="w-full bg-card" 
          style={{ height: 'var(--safe-area-top)' }} 
        />
        
        {/* Header */}
        <header className="w-full border-b border-border/50 bg-card">
          <div className="max-w-screen-xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <HamburgerMenu isAdmin={isPastor} />
              {title && (
                <h1 className="text-lg sm:text-xl font-bold text-foreground truncate">{title}</h1>
              )}
            </div>
          </div>
        </header>
      </div>

      {/* Main Content - extra padding for floating pill nav */}
      <main className={showBottomNav ? "pb-24 sm:pb-28" : "pb-6"}>
        {children}
      </main>

      {/* Bottom Navigation */}
      {showBottomNav && <BottomNavigation />}
    </div>
  );
};
