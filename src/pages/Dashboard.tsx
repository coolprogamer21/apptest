import { useCallback } from "react";
import { Layout } from "@/components/Layout";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { PullToRefresh } from "@/components/PullToRefresh";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
            <Card className="overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 border-primary/20 animate-fade-in shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
              <CardContent className="relative pt-5 pb-5 sm:pt-7 sm:pb-7">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">Welcome Back!</h1>
              </CardContent>
            </Card>

            {/* Quick Actions - optimized touch targets */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={action.label}
                  variant="outline"
                  className="h-20 sm:h-24 flex-col gap-2 sm:gap-2.5 border-border/50 hover:border-primary/30 hover:bg-primary/5 hover:shadow-lg hover:shadow-primary/5 active:scale-95 transition-all duration-300 animate-fade-in-up"
                  style={{ animationDelay: `${(index + 1) * 80}ms` }}
                  onClick={() => navigate(action.path)}
                >
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                    <action.icon className="h-5 w-5 sm:h-5.5 sm:w-5.5 text-primary" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold">{action.label}</span>
                </Button>
              ))}
            </div>

            {/* Upcoming Events */}
            <div className="animate-fade-in-up" style={{ animationDelay: "400ms" }}>
              <UpcomingEvents />
            </div>
          </div>
        </PullToRefresh>
      </PageTransition>
    </Layout>
  );
}
