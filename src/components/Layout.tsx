import { ReactNode } from "react";
import { HamburgerMenu } from "./HamburgerMenu";
import { BottomNavigation } from "./BottomNavigation";
import { useRole } from "@/hooks/useRole";
import logo from "@/assets/logo.png";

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
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card">
        <div className="max-w-screen-xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HamburgerMenu isAdmin={isPastor} />
            {title ? (
              <h1 className="text-xl font-bold text-foreground">{title}</h1>
            ) : (
              <img src={logo} alt="Williamsport Assembly" className="h-10 w-auto" />
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={showBottomNav ? "pb-20" : "pb-6"}>
        {children}
      </main>

      {/* Bottom Navigation */}
      {showBottomNav && <BottomNavigation />}
    </div>
  );
};
