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
            <Card className="bg-gradient-to-br from-primary/10 via-background to-accent/20 border-primary/20 animate-fade-in">
              <CardContent className="pt-4 pb-4 sm:pt-6 sm:pb-6">
                <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">Welcome Back!</h1>
                <p className="text-muted-foreground text-sm sm:text-lg">
                  Stay connected with your church community
                </p>
              </CardContent>
            </Card>

            {/* Quick Actions - optimized touch targets */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={action.label}
                  variant="outline"
                  className="h-20 sm:h-24 flex-col gap-1.5 sm:gap-2 hover:bg-primary/5 hover:border-primary active:scale-95 transition-all animate-fade-in-up"
                  style={{ animationDelay: `${(index + 1) * 100}ms` }}
                  onClick={() => navigate(action.path)}
                >
                  <action.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="text-xs sm:text-sm font-medium">{action.label}</span>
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
