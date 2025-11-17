import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";

interface ProtectedRouteProps {
  children: ReactNode;
  isAuthenticated?: boolean;
}

export const ProtectedRoute = ({ 
  children, 
  isAuthenticated = false // TODO: Replace with actual auth state
}: ProtectedRouteProps) => {
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <>{children}</>;
};
