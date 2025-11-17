import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Calendar from "./pages/Calendar";
import EventDetails from "./pages/EventDetails";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Install from "./pages/Install";
import AdminEvents from "./pages/admin/AdminEvents";
import AddEvent from "./pages/admin/AddEvent";
import EditEvent from "./pages/admin/EditEvent";
import NotFound from "./pages/NotFound";
import { ROUTES } from "@/lib/routes";
import { AdminRoute } from "./components/AdminRoute";
import { PWAInstallPrompt } from "./components/PWAInstallPrompt";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <PWAInstallPrompt />
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.HOME} element={<Dashboard />} />
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.CALENDAR} element={<Calendar />} />
          <Route path={ROUTES.EVENT_DETAILS} element={<EventDetails />} />
          <Route path={ROUTES.PROFILE} element={<Profile />} />
          <Route path={ROUTES.NOTIFICATIONS} element={<Notifications />} />
          <Route path="/install" element={<Install />} />
          <Route 
            path={ROUTES.ADMIN_EVENTS} 
            element={
              <AdminRoute isAdmin={false}>
                <AdminEvents />
              </AdminRoute>
            } 
          />
          <Route 
            path={ROUTES.ADMIN_EVENT_NEW} 
            element={
              <AdminRoute isAdmin={false}>
                <AddEvent />
              </AdminRoute>
            } 
          />
          <Route 
            path={ROUTES.ADMIN_EVENT_EDIT} 
            element={
              <AdminRoute isAdmin={false}>
                <EditEvent />
              </AdminRoute>
            } 
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
