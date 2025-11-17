import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { useRole } from "@/hooks/useRole";
import { LoadingSpinner } from "./LoadingSpinner";

interface AdminRouteProps {
  children: ReactNode;
}

export const AdminRoute = ({ children }: AdminRouteProps) => {
  const { isPastor, loading } = useRole();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isPastor) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <>{children}</>;
};
