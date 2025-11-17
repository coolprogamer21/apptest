import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

interface AdminRouteProps {
  children: ReactNode;
  isAdmin?: boolean;
}

export const AdminRoute = ({ 
  children, 
  isAdmin = false // TODO: Replace with actual admin role check
}: AdminRouteProps) => {
  if (!isAdmin) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <>{children}</>;
};
