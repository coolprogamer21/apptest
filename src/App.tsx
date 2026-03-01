import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NavigationDirectionProvider } from "@/contexts/NavigationDirection";
import { ThemeProvider } from "@/hooks/useTheme";

import { NotificationPrompt } from "./components/NotificationPrompt";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { DespiaInitializer } from "./components/DespiaInitializer";
import { LoadingSpinner } from "./components/LoadingSpinner";
import { ROUTES } from "@/lib/routes";
import { AdminRoute } from "./components/AdminRoute";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAndroidBackButton } from "@/hooks/useAndroidBackButton";

// Lazy-load all page components
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Calendar = lazy(() => import("./pages/Calendar"));
const Live = lazy(() => import("./pages/Live"));
const EventDetails = lazy(() => import("./pages/EventDetails"));
const Profile = lazy(() => import("./pages/Profile"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Install = lazy(() => import("./pages/Install"));
const AdminEvents = lazy(() => import("./pages/admin/AdminEvents"));
const AddEvent = lazy(() => import("./pages/admin/AddEvent"));
const EditEvent = lazy(() => import("./pages/admin/EditEvent"));
const UserRoles = lazy(() => import("./pages/admin/UserRoles"));
const NotFound = lazy(() => import("./pages/NotFound"));

const BackButtonHandler = () => {
  useAndroidBackButton();
  return null;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <LoadingSpinner />
  </div>
);

const App = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            
            <NavigationDirectionProvider>
            <BackButtonHandler />
            <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path={ROUTES.LOGIN} element={<Login />} />
              <Route path="/install" element={<Install />} />
              <Route 
                path={ROUTES.HOME} 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path={ROUTES.CALENDAR} 
                element={
                  <ProtectedRoute>
                    <Calendar />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path={ROUTES.LIVE} 
                element={
                  <ProtectedRoute>
                    <Live />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path={ROUTES.EVENT_DETAILS} 
                element={
                  <ProtectedRoute>
                    <EventDetails />
                  </ProtectedRoute>
                }
              />
              <Route 
                path={ROUTES.PROFILE} 
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path={ROUTES.NOTIFICATIONS} 
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path={ROUTES.ADMIN_EVENTS} 
                element={
                  <AdminRoute>
                    <AdminEvents />
                  </AdminRoute>
                } 
              />
              <Route 
                path={ROUTES.ADMIN_EVENT_NEW} 
                element={
                  <AdminRoute>
                    <AddEvent />
                  </AdminRoute>
                } 
              />
              <Route 
                path={ROUTES.ADMIN_EVENT_EDIT} 
                element={
                  <AdminRoute>
                    <EditEvent />
                  </AdminRoute>
                } 
              />
              <Route 
                path={ROUTES.ADMIN_USER_ROLES} 
                element={
                  <AdminRoute>
                    <UserRoles />
                  </AdminRoute>
                } 
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
            </NavigationDirectionProvider>
            <NotificationPrompt />
            <OfflineIndicator />
            <DespiaInitializer />
          </TooltipProvider>
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);

export default App;
