import { Menu, Settings, HelpCircle, Info, Shield, Home } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { NavLink } from "@/components/NavLink";
import { ROUTES } from "@/lib/routes";

interface HamburgerMenuProps {
  isAdmin?: boolean;
}

export const HamburgerMenu = ({ isAdmin = false }: HamburgerMenuProps) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px]">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-4 mt-6">
          <NavLink
            to={ROUTES.HOME}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
          >
            <Home className="h-5 w-5" />
            <span className="font-medium">Home</span>
          </NavLink>
          
          {isAdmin && (
            <>
              <Separator />
              <NavLink
                to={ROUTES.ADMIN_EVENTS}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
              >
                <Shield className="h-5 w-5" />
                <span className="font-medium">Admin Panel</span>
              </NavLink>
            </>
          )}
          
          <Separator />
          
          <NavLink
            to={ROUTES.PROFILE}
            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors"
          >
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </NavLink>
          
          <button className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors text-left">
            <HelpCircle className="h-5 w-5" />
            <span>Help & Support</span>
          </button>
          
          <button className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors text-left">
            <Info className="h-5 w-5" />
            <span>About</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
