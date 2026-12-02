import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import { AuthProvider } from "@/contexts/AuthContext";
import { NavigationDirectionProvider } from "@/contexts/NavigationDirection";
import { ThemeProvider } from "@/hooks/useTheme";

import { NotificationPrompt } from "./components/NotificationPrompt";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { DespiaInitializer } from "./components/DespiaInitializer";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Calendar from "./pages/Calendar";
import Live from "./pages/Live";
import Announcements from "./pages/Announcements";
import AnnouncementDetails from "./pages/AnnouncementDetails";
import EventDetails from "./pages/EventDetails";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Install from "./pages/Install";
import AdminEvents from "./pages/admin/AdminEvents";
import AddEvent from "./pages/admin/AddEvent";
import EditEvent from "./pages/admin/EditEvent";
import UserRoles from "./pages/admin/UserRoles";
import AdminPanel from "./pages/admin/AdminPanel";
import NotFound from "./pages/NotFound";
import { ROUTES } from "@/lib/routes";
import { AdminRoute } from "./components/AdminRoute";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAndroidBackButton } from "@/hooks/useAndroidBackButton";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { DURATION, EASE } from "@/lib/motion";

const BackButtonHandler = () => {
  useAndroidBackButton();
  return null;
};

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <ErrorBoundary resetKey={location.pathname}>
    {/* mode="wait" keeps the exiting route mounted alone. The navigation dock is
        portaled to document.body, so overlapping routes would stack two docks and
        the glass backdrop-filter would blur the icons underneath into a glow. */}
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: {
            duration: shouldReduceMotion ? 0 : DURATION.base,
            ease: EASE.out,
          },
        }}
        exit={{
          opacity: 0,
          y: shouldReduceMotion ? 0 : -4,
          transition: {
            duration: shouldReduceMotion ? 0 : DURATION.fast,
            ease: EASE.in,
          },
        }}
        className="absolute inset-0 w-full overflow-y-auto bg-background"
      >
        <ErrorBoundary key={location.pathname}>
        <Routes location={location}>




              <Route path={ROUTES.LOGIN} element={<Login />} />
              <Route path="/install" element={<Install />} />
              <Route path={ROUTES.ANNOUNCEMENTS} element={<Announcements />} />
              <Route path={ROUTES.ANNOUNCEMENT_DETAILS} element={<AnnouncementDetails />} />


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
                path={ROUTES.ADMIN} 
                element={
                  <AdminRoute>
                    <AdminPanel />
                  </AdminRoute>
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
        </ErrorBoundary>
      </motion.div>
    </AnimatePresence>
    </ErrorBoundary>
  );

};

const App = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />

            <div className="relative min-h-screen overflow-hidden bg-background">
              <NavigationDirectionProvider>
                <BackButtonHandler />
                <AnimatedRoutes />
              </NavigationDirectionProvider>
            </div>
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
