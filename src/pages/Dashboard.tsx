import { useCallback } from "react";
import { Layout } from "@/components/Layout";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import { PullToRefresh } from "@/components/PullToRefresh";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Calendar, Bell, Megaphone, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/lib/routes";
import { useEvents } from "@/hooks/useEvents";

export default function Dashboard() {
  const navigate = useNavigate();
  const { refetch } = useEvents();

  const quickActions = [
    { icon: Calendar, label: "Calendar", path: ROUTES.CALENDAR },
    { icon: Megaphone, label: "Posts", path: ROUTES.ANNOUNCEMENTS },
    { icon: Bell, label: "Alerts", path: ROUTES.NOTIFICATIONS },
  ];

  const handleRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  return (
    <Layout>
      <PageTransition>
        <PullToRefresh onRefresh={handleRefresh} className="h-full">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-8">
            {/* Welcome Section */}
            <div className="animate-fade-in">
              <div className="rounded-xl overflow-hidden bg-secondary border border-border/60 p-6 sm:p-8 shadow-lg shadow-background/30">
                <p className="text-[11px] font-bold uppercase text-primary mb-2">Williamsport Assembly</p>
                <div className="flex items-end justify-between gap-4">
                  <h1 className="text-2xl sm:text-3xl font-bold text-secondary-foreground">Welcome back</h1>
                  <div className="h-10 w-10 rounded-lg bg-primary/15 flex items-center justify-center text-primary shrink-0">
                    <ArrowUpRight className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={action.label}
                  variant="ghost"
                  className="h-24 sm:h-28 flex-col gap-3 rounded-xl bg-card border border-border/60 hover:border-primary/40 hover:bg-accent/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 animate-fade-in-up"
                  style={{ animationDelay: `${(index + 1) * 80}ms` }}
                  onClick={() => navigate(action.path)}
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <action.icon className="h-5 w-5 text-primary" />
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
