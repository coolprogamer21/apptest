import { useCallback } from "react";
import { Layout } from "@/components/Layout";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { PullToRefresh } from "@/components/PullToRefresh";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Calendar, Bell, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { useEvents } from "@/hooks/useEvents";

export default function Dashboard() {
  const navigate = useNavigate();
  const { refetch } = useEvents();

  const quickActions = [
    { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
    { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS },
    { icon: Users, label: "Profile", path: ROUTES.PROFILE },
  ];

  const handleRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  return (
    <Layout>
      <PageTransition>
        <PullToRefresh onRefresh={handleRefresh} className="h-full">
          <div className="max-w-screen-xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-8">
            {/* Welcome Section */}
            <div className="animate-fade-in">
              <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 border border-border/50 p-5 sm:p-7 shadow-sm">
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground text-center sm:text-left">
                  Welcome Back!
                </h1>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={action.label}
                  variant="ghost"
                  className="h-[88px] sm:h-24 flex-col gap-2.5 rounded-2xl bg-card border border-border/50 hover:border-primary/30 hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/5 transition-[transform,background-color,border-color,box-shadow] duration-150 ease-out animate-fade-in-up motion-reduce:animate-none"
                  style={{ animationDelay: `${index * 45}ms` }}
                  onClick={() => navigate(action.path)}
                >
                  <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                    <action.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold">{action.label}</span>
                </Button>
              ))}
            </div>

            {/* Upcoming Events */}
            <div className="animate-fade-in-up motion-reduce:animate-none" style={{ animationDelay: "150ms" }}>
              <UpcomingEvents />
            </div>
          </div>
        </PullToRefresh>
      </PageTransition>
    </Layout>
  );
}
